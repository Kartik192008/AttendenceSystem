import { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, FlaskConical, GraduationCap, Search, Target } from 'lucide-react';
import { SYLLABUS, type SyllabusSubject } from '@/lib/syllabus';

function highlight(text: string, query: string) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: 'hsl(44 90% 62%)', color: 'inherit', padding: 0 }}>{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function SyllabusPage() {
  const [selectedCode, setSelectedCode] = useState(SYLLABUS[0].code);
  const [query, setQuery] = useState('');
  const selected = SYLLABUS.find((s) => s.code === selectedCode) ?? SYLLABUS[0];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: { subject: SyllabusSubject; unitNo?: number; kind: string; text: string }[] = [];
    for (const s of SYLLABUS) {
      if (s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) {
        out.push({ subject: s, kind: 'subject', text: `${s.code} · ${s.name}` });
      }
      for (const u of s.units) {
        if (u.name.toLowerCase().includes(q) || u.contents.toLowerCase().includes(q)) {
          out.push({ subject: s, unitNo: u.no, kind: 'unit', text: `${s.code} · Unit ${u.no}: ${u.name}` });
        }
      }
      s.outcomes.forEach((o, i) => {
        if (o.toLowerCase().includes(q)) out.push({ subject: s, kind: 'outcome', text: `${s.code} · CO${i + 1}: ${o}` });
      });
      if (s.books) s.books.forEach((b) => { if (b.toLowerCase().includes(q)) out.push({ subject: s, kind: 'book', text: `${s.code} · Book: ${b}` }); });
    }
    return out.slice(0, 60);
  }, [query]);

  const select = (code: string) => {
    setSelectedCode(code);
    window.scrollTo({ top: 0 });
  };

  const jumpToUnit = (no: number) => {
    document.getElementById(`unit-${no}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const idx = SYLLABUS.findIndex((s) => s.code === selected.code);
  const prev = SYLLABUS[idx - 1];
  const next = SYLLABUS[idx + 1];

  return (
    <div className="content">
      <div className="page-heading fade-up">
        <div>
          <div className="eyebrow">Syllabus · M.Tech IT · 2nd Semester</div>
          <h1>Course Syllabus</h1>
          <p className="subheading">Full-semester syllabus, unit-wise, with outcomes and CO–PO mapping. Use the search box to find any keyword across all subjects.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" style={{ minWidth: 220 }} onClick={() => document.getElementById('syllabus-body')?.scrollIntoView({ behavior: 'smooth' })}>
            <BookOpen className="icon" /> Jump to syllabus
          </button>
        </div>
      </div>

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="card-title">Search syllabus</div>
        <div className="card-kicker">Keyword across subjects, units, outcomes and books</div>
        <div style={{ position: 'relative', maxWidth: 520, marginTop: 12 }}>
          <Search className="icon" style={{ position: 'absolute', left: 12, top: 12, color: 'hsl(var(--muted-foreground))' }} />
          <input
            className="input input-search"
            style={{ paddingLeft: 36, width: '100%', minWidth: 0 }}
            placeholder="Search e.g. hypothesis, polymorphism, CRC, inheritance..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-testid="input-syllabus-search"
          />
        </div>
      </div>

      {query.trim() && (
        <section className="card" style={{ marginBottom: 18 }}>
          <div className="card-header">
            <div>
              <div className="card-title">{results.length} result{results.length === 1 ? '' : 's'} for “{query}”</div>
              <div className="card-kicker">Click a result to open that subject</div>
            </div>
            <button className="btn btn-quiet" onClick={() => setQuery('')}>Clear</button>
          </div>
          <div style={{ padding: '0 22px 20px' }}>
            {results.length === 0 ? (
              <div className="empty-state"><div className="list-title">No matches</div><div className="list-meta">Try a different keyword or a subject code.</div></div>
            ) : (
              <div className="list">
                {results.map((r, i) => (
                  <button
                    key={i}
                    className="list-row"
                    style={{ all: 'unset', cursor: 'pointer', width: '100%', boxSizing: 'border-box' }}
                    onClick={() => select(r.subject.code)}
                  >
                    <div className="list-main">
                      <div className="list-title">{highlight(r.text, query)}</div>
                      <div className="list-meta">{r.kind} · {r.subject.code}</div>
                    </div>
                    <ChevronRight className="icon" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="card-title">Subjects</div>
        <div className="card-kicker">Batch IT-2K26 · Semester II</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {SYLLABUS.map((s) => (
            <button
              key={s.code}
              className={`segment ${selected.code === s.code ? 'active' : ''}`}
              onClick={() => select(s.code)}
              style={{ minHeight: 40, fontSize: 13 }}
              data-testid={`syllabus-subject-${s.code}`}
            >
              {s.type === 'lab' && <FlaskConical className="icon" style={{ width: 14, height: 14, marginRight: 4, verticalAlign: '-2px' }} />}
              {s.type === 'viva' && <GraduationCap className="icon" style={{ width: 14, height: 14, marginRight: 4, verticalAlign: '-2px' }} />}
              {s.code} · {s.name}
            </button>
          ))}
        </div>
      </div>

      <div id="syllabus-body" />

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="card-title">Contents</div>
        <div className="card-kicker">{selected.code} · {selected.name} · jump to a unit</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {selected.units.length === 0 && <div className="list-meta">No unit-wise content listed for this subject.</div>}
          {selected.units.map((u) => (
            <button key={u.no} className="segment" onClick={() => jumpToUnit(u.no)} style={{ minHeight: 38 }}>
              Unit {u.no} · {u.name.length > 40 ? u.name.slice(0, 40) + '…' : u.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <button className="btn" onClick={() => prev && select(prev.code)} disabled={!prev}><ChevronLeft className="icon" /> Previous</button>
        <span className="list-meta">{idx + 1} / {SYLLABUS.length}</span>
        <button className="btn" onClick={() => next && select(next.code)} disabled={!next}>Next <ChevronRight className="icon" /></button>
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        <section className="card card-pad fade-up">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow">{selected.code} · {selected.type}</div>
              <h2 style={{ fontSize: 26 }}>{selected.name}</h2>
              <div className="list-meta" style={{ marginTop: 6 }}>
                L: {selected.L} · P: {selected.P} · C: {selected.C} · Credits: {selected.credits}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="status-pill status-upcoming"><BookOpen className="icon" /> {selected.type}</span>
              <span className="status-pill status-present"><Target className="icon" /> {selected.outcomes.length} outcomes</span>
            </div>
          </div>
          {selected.aim && (
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Aim</div>
              <p className="subheading" style={{ marginTop: 6 }}>{selected.aim}</p>
            </div>
          )}
          {selected.objectives && selected.objectives.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Objectives</div>
              <ul className="list-meta" style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.7 }}>
                {selected.objectives.map((o, i) => <li key={i}>{highlight(o, query)}</li>)}
              </ul>
            </div>
          )}
          {selected.note && (
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Note</div>
              <p className="subheading" style={{ marginTop: 6 }}>{selected.note}</p>
            </div>
          )}
        </section>

        <section className="card card-pad">
          <div className="card-title">Course Outcomes (CO)</div>
          <div className="card-kicker">What you will be able to do by the end</div>
          <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
            {selected.outcomes.map((o, i) => (
              <div key={i} className="list-row" style={{ padding: '12px 16px', border: '1px solid hsl(var(--border))', borderRadius: 9 }}>
                <span className="status-pill status-upcoming" style={{ flex: 'none' }}>CO{i + 1}</span>
                <span style={{ fontSize: 13 }}>{highlight(o.replace(new RegExp(`^CO${i + 1}:\\s*`), ''), query)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card card-pad">
          <div className="card-title">Course Content (units)</div>
          <div className="card-kicker">Click a unit above to jump here</div>
          <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
            {selected.units.length === 0 && <div className="empty-state"><div className="list-meta">No unit-wise content listed.</div></div>}
            {selected.units.map((u) => (
              <div key={u.no} id={`unit-${u.no}`} className="card" style={{ padding: '16px 18px', scrollMarginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
                  <div className="subject-code">Unit {u.no}{u.hours ? ` · ${u.hours} hrs` : ''}</div>
                </div>
                <h3 style={{ marginTop: 6, fontSize: 16 }}>{highlight(u.name, query)}</h3>
                <p className="subheading" style={{ marginTop: 8, lineHeight: 1.65 }}>{highlight(u.contents, query)}</p>
              </div>
            ))}
          </div>
        </section>

        {(selected.books || selected.references) && (
          <section className="card card-pad">
            <div className="card-title">Books and Reading</div>
            <div className="card-kicker">Recommended and reference texts</div>
            <ul className="list-meta" style={{ marginTop: 12, paddingLeft: 18, lineHeight: 1.8 }}>
              {selected.books?.map((b, i) => <li key={i}>{highlight(b, query)}</li>)}
              {selected.references?.map((b, i) => <li key={`r${i}`}>{highlight(b, query)}</li>)}
            </ul>
          </section>
        )}

        {selected.poMap && selected.poMap.length > 0 && (
          <section className="card card-pad">
            <div className="card-title">CO–PO / PSO Mapping</div>
            <div className="card-kicker">Program outcomes mapped to course outcomes</div>
            <div className="table-wrap" style={{ marginTop: 14 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ minWidth: 320 }}>Program Specific Outcome</th>
                    <th>CO1</th><th>CO2</th><th>CO3</th><th>CO4</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.poMap.map((m, i) => (
                    <tr key={i}>
                      <td style={{ fontSize: 13 }}>{highlight(m.po, query)}</td>
                      {['CO1', 'CO2', 'CO3', 'CO4'].map((co) => (
                        <td key={co} style={{ textAlign: 'center' }}>
                          {m.cos.includes(co) ? <span style={{ color: 'hsl(158 48% 30%)', fontWeight: 700 }}>✓</span> : <span style={{ color: 'hsl(var(--muted-foreground))' }}>–</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 40 }}>
        <button className="btn" onClick={() => prev && select(prev.code)} disabled={!prev}><ChevronLeft className="icon" /> Previous</button>
        <span className="list-meta">End of {selected.code}</span>
        <button className="btn" onClick={() => next && select(next.code)} disabled={!next}>Next <ChevronRight className="icon" /></button>
      </div>
    </div>
  );
}
