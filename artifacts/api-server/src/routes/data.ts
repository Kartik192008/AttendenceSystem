import { Router, type IRouter } from "express";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import { supabase } from "../lib/supabase";

const router: IRouter = Router();

router.get("/data", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.user!.id;

  const [profileResult, subjectsResult, lecturesResult, eventsResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("subjects").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
    supabase.from("lectures").select("*").eq("user_id", userId).order("lecture_date", { ascending: true }).order("start_time", { ascending: true }),
    supabase.from("calendar_events").select("*").eq("user_id", userId).order("event_date", { ascending: true }),
  ]);

  if (profileResult.error) {
    return res.status(500).json({ error: `Failed to load profile: ${profileResult.error.message}` });
  }

  const profile = profileResult.data;
  if (!profile) {
    const empty = {
      id: userId,
      name: req.user!.email ?? "User",
      email: req.user!.email ?? "",
      threshold: 75,
      semester_start: new Date().toISOString().slice(0, 10),
      semester_end: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    };
    const { error: insertError } = await supabase.from("profiles").insert(empty);
    if (insertError) {
      return res.status(500).json({ error: `Failed to create profile: ${insertError.message}` });
    }
    return res.json({
      profile: empty,
      subjects: [],
      lectures: [],
      events: [],
    });
  }

  res.json({
    profile: {
      name: profile.name,
      email: profile.email,
      threshold: profile.threshold,
      semesterStart: profile.semester_start,
      semesterEnd: profile.semester_end,
    },
    subjects: (subjectsResult.data ?? []).map((subject) => ({
      id: subject.id,
      code: subject.code,
      name: subject.name,
      faculty: subject.faculty,
      type: subject.type,
      credits: subject.credits,
      color: subject.color,
    })),
    lectures: (lecturesResult.data ?? []).map((lecture) => ({
      id: lecture.id,
      subjectId: lecture.subject_id,
      date: lecture.lecture_date,
      startTime: lecture.start_time,
      endTime: lecture.end_time,
      status: lecture.status,
      note: lecture.note,
    })),
    events: (eventsResult.data ?? []).map((event) => ({
      id: event.id,
      date: event.event_date,
      label: event.label,
      type: event.event_type,
    })),
  });
});

router.post("/data", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { profile, subjects, lectures, events } = req.body as {
    profile: { name: string; email: string; threshold: number; semesterStart: string; semesterEnd: string };
    subjects: { id: string; code: string; name: string; faculty: string; type: string; credits: number; color: string }[];
    lectures: { id: string; subjectId: string; date: string; startTime: string; endTime: string; status: string; note: string }[];
    events: { id: string; date: string; label: string; type: string }[];
  };

  if (!profile) {
    return res.status(400).json({ error: "Profile is required." });
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userId,
    name: profile.name,
    email: profile.email,
    threshold: profile.threshold,
    semester_start: profile.semesterStart,
    semester_end: profile.semesterEnd,
  });
  if (profileError) {
    return res.status(500).json({ error: `Failed to save profile: ${profileError.message}` });
  }

  if (subjects?.length) {
    const { error: subjectsError } = await supabase.from("subjects").upsert(
      subjects.map((subject) => ({
        ...subject,
        user_id: userId,
      })),
    );
    if (subjectsError) {
      return res.status(500).json({ error: `Failed to save subjects: ${subjectsError.message}` });
    }
  }

  if (lectures?.length) {
    const { error: lecturesError } = await supabase.from("lectures").upsert(
      lectures.map((lecture) => ({
        ...lecture,
        subject_id: lecture.subjectId,
        lecture_date: lecture.date,
        start_time: lecture.startTime,
        end_time: lecture.endTime,
        user_id: userId,
      })),
    );
    if (lecturesError) {
      return res.status(500).json({ error: `Failed to save lectures: ${lecturesError.message}` });
    }
  }

  if (events?.length) {
    const { error: eventsError } = await supabase.from("calendar_events").upsert(
      events.map((event) => ({
        ...event,
        event_date: event.date,
        event_type: event.type,
        user_id: userId,
      })),
    );
    if (eventsError) {
      return res.status(500).json({ error: `Failed to save events: ${eventsError.message}` });
    }
  }

  res.json({ ok: true });
});

export default router;
