export type SyllabusUnit = {
  no: number;
  name: string;
  contents: string;
  hours?: number;
};

export type PoMap = { po: string; cos: string[] };

export type SyllabusSubject = {
  code: string;
  name: string;
  type: 'theory' | 'lab' | 'viva';
  L: number;
  P: number;
  C: number;
  credits: number;
  aim?: string;
  objectives?: string[];
  outcomes: string[];
  units: SyllabusUnit[];
  books?: string[];
  references?: string[];
  poMap?: PoMap[];
  note?: string;
};

export const SYLLABUS: SyllabusSubject[] = [
  {
    code: 'IT-201',
    name: 'Mathematics - II',
    type: 'theory',
    L: 3,
    P: 1,
    C: 0,
    credits: 4,
    aim: 'To make students aware of Probability and Statistical Methods for research and real-life data analysis.',
    objectives: [
      'Understand basic concepts of Probability and Statistical Methods for data analysis.',
      'Learn Hypothesis testing.',
      'Learn the application of different tests such as Chi-square, t & F statistic.',
    ],
    outcomes: [
      'CO1: Understand the Importance of Statistics Methods.',
      'CO2: Develop, present and interpret the Estimation theory.',
      'CO3: Calculate and apply Test of significance for small samples (Chi-square, t and F-statistics, t-distribution).',
      'CO4: Analysis of variance and design of experiments: One-way and two-way.',
    ],
    units: [
      { no: 1, name: 'Theoretical Probability Distribution', contents: 'Random Variable, Types of Probability Distribution (discrete and continuous - Binomial, Poisson, and Normal Distribution) and their applications in business.', hours: 4 },
      { no: 2, name: 'Estimation', contents: 'Unbiased-ness, consistency, efficiency and sufficiency, minimum variance unbiased estimator, Cramer-Rao inequality and its application, Maximum Likelihood estimator. Interval estimation: Confidence Interval and Confidence limits, Confidence limits for large samples.', hours: 6 },
      { no: 3, name: 'Testing of Hypothesis', contents: 'Simple and Composite hypothesis, Test of significance for Samples, Test for single proportion and for difference of proportion, Test of significance for single mean or proportion, Test of significance for difference of means or proportion.', hours: 6 },
      { no: 4, name: 'Test of significance for large samples', contents: 'Procedure for testing of Hypothesis, Test of significance for large samples, test for single proportion and for difference of proportions, Test of significance for single mean, Test of significance for difference of means for large samples.', hours: 6 },
      { no: 5, name: 'Test of significance for small samples and t-distribution', contents: 'Concept of Chi-square, t and F-statistics, Test for Chi-square distribution (goodness of fit, independence of attributes, homogeneity of correlation coefficients). Test based on t-distribution: t-test for single mean, difference of means, paired t-test, t-test for significance of an observed sample correlation coefficient.', hours: 6 },
      { no: 6, name: 'F-distribution and Non Parametric tests', contents: 'Test based on F-distribution (equality of population variance, significance of an observed multiple correlation coefficients). Non parametric tests: sign-test, median test, run test, Wilcoxon signed rank test.', hours: 6 },
      { no: 7, name: 'Analysis of variance and design of experiments', contents: 'One-way and two-way classification with one observation per cell, Design of experiments: completely randomized design, randomized block design and Latin square design.', hours: 6 },
    ],
    books: [
      'Text: S.C. Gupta & V.K. Kapoor, Fundamentals of Mathematical Statistics, S. Chand.',
      'Text: S.C. Gupta & V.K. Kapoor, Fundamentals of Applied Statistics, S. Chand.',
      'Reference: A.M. Gun, M.K. Gupta, B. Dasgupta, An Outline of Statistical Theory (Vol. 1).',
    ],
  },
  {
    code: 'IT-201A',
    name: 'Chemistry and Environment Sciences',
    type: 'theory',
    L: 3,
    P: 1,
    C: 0,
    credits: 4,
    aim: 'To make students familiar with different issues related to Environmental Science and basics of Chemistry.',
    objectives: [
      'Understand basic concepts of Chemistry and Environment Sciences to study nature, its security, safety, protection and applying ethics to save the environment.',
      'Increase plantations and use biodegradable items, focus on recycle and re-usability, ban plastic, reduce chemical/harmful wastes and pollution/carbon content, use renewable energy resources.',
    ],
    outcomes: [
      'CO1: Understand the Importance of Chemistry and Environment Science.',
      'CO2: Develop and use Renewable Energy Resources present in the earth and its atmosphere.',
      'CO3: Study Environment ethics and conserve the Ecosystem for future.',
      'CO4: Reduce pollution, reduce and recycle wastes.',
    ],
    units: [
      { no: 1, name: 'Introduction, types and classification of Energy', contents: 'Sources of Energy: Renewable & Non-renewable (Fossil fuel, Biomass, Geothermal, Hydrogen, Solar, Wind, Hydro, nuclear energy). Polymer: polymerization, natural & synthetic rubber (Polythene, PVC, PMMA, Polyster, Polythene, Teflon, etc.).', hours: 8 },
      { no: 2, name: 'Ecosystem, Polymer, and Environment', contents: 'Ecosystem - Water, Carbon, Nitrogen cycles. Polymers and recycling of polymer (Polythene, PVC, PMMA, Polyester, Polythene, Teflon, Polyethylene, Polypropylene, Polystyrene, etc.), Vulcanization. Cycles in Environment.', hours: 8 },
      { no: 3, name: 'Air Pollution & Sound', contents: 'Air pollutants, classification, adverse effects. Causes of Air pollution (chemical, Green house effect, ozone layer depletion, acid Rain). Sound Pollution: causes, controlling measures, effects.', hours: 8 },
      { no: 4, name: 'Water Pollution', contents: 'Pollutants in water, adverse effects. Treatment of Domestic & Industrial water effluent. Society, Ethics & Human values - Impact of waste on society. Solid waste management (Thermal, Plastic, Agriculture, domestic and e-waste). Ethics and moral values, Environmental Protection Acts.', hours: 8 },
      { no: 5, name: 'Ecosystem, Polymer, and Environment (continued)', contents: 'Renewable and non-renewable resources, Energy, Environment & Ecology; polymer, recycling and vulcanization; ecosystem-water, carbon, nitrogen; information technology ethics; environmental impact assessment; natural resource management.', hours: 8 },
    ],
    books: [
      'Text: "Energy Environment Ecology and Society" by Dr. Surinder Deshwal, Dhanpat Rai Publication.',
    ],
    references: [
      'Harris, CE, Prichard MS, Rabin\'s MJ, "Engineering Ethics"; Cengage.',
      'Rana SVS; "Essentials of Ecology and Environment"; PHI Pub.',
      'Raynold, GW "Ethics in information Technology"; Cengage.',
      'Svakumar; Energy Environment & Ethics in society; TMH.',
      'AK De "Environmental Chemistry"; New Age Int. Publ.',
      'BK Sharma, "Environmental Chemistry"; Goel Publ. House.',
    ],
    poMap: [
      { po: 'PSO1: Investigate complexities of the natural environment and our relationship with it.', cos: ['CO1', 'CO2', 'CO3'] },
      { po: 'PSO2: Use computer-based GIS to study environmental change / Problem solving & critical thinking / acquire knowledge for skilled positions.', cos: ['CO1', 'CO2', 'CO3'] },
      { po: 'PSO3: Become effective scientific communicators/collaborators / higher studies / study environment and ecosystems / natural resources.', cos: ['CO2', 'CO4'] },
      { po: 'PSO4: Knowledge and concept of biodiversity and its conservation / Cooperation/Teamwork / Resource Management.', cos: ['CO4'] },
      { po: 'PSO5: Basic knowledge of causes, effect and control of pollution / apply quantitative analysis and field research techniques.', cos: ['CO1', 'CO2', 'CO3'] },
      { po: 'PSO6: Communication skills / Decision making skills / Project Managerial Skill / Environmental constraints / Research Skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
    ],
  },
  {
    code: 'IT-203A',
    name: 'Digital Computer Organization',
    type: 'theory',
    L: 3,
    P: 1,
    C: 0,
    credits: 4,
    aim: 'To make students understand the organization of the computer and the way hardware components are connected to form a computer system.',
    outcomes: [
      'CO1: Identify various components of computer and their interconnection.',
      'CO2: Identify basic components and design of the CPU, the ALU and control unit.',
      'CO3: Understand instruction formats and addressing modes.',
      'CO4: Understand interconnection and interfacing of various units of a computer system.',
    ],
    units: [
      { no: 1, name: 'Introduction to computer organization', contents: 'Basic difference between computer organization and computer architecture, Von-Neumann architecture, computer components, interconnection structures, Bus interconnection.', hours: 5 },
      { no: 2, name: 'Register Transfer And Microoperations', contents: 'Register transfer language, bus and memory transfers, arithmetic microoperations, logic microoperations, shift microoperations.', hours: 5 },
      { no: 3, name: 'Basic computer organization and design', contents: 'Instruction codes, stored program organization, computer registers, common bus system, memory-reference instruction.', hours: 6 },
      { no: 4, name: 'Input-Output organization', contents: 'I/O interface models of transfer, interrupt driven I/O, priority interrupt, DMA, I/O processor and serial communication, synchronous/asynchronous data transfer, strobe control, handshaking, working mechanism of peripherals: keyboard, mouse, scanners, video display, touch screen, etc.', hours: 6 },
      { no: 5, name: 'Control unit', contents: 'Instruction word format, fetch and execution cycle, sequence of operation of control registers, control of arithmetic operations, microprogramming concepts.', hours: 6 },
    ],
    poMap: [
      { po: 'PSO1: Algorithm development / Computer Based Solution / Development Application / Disciplinary Knowledge / Environmental constraints.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO2: Programming Skill / Problem Solving & Critical thinking / Mathematical Analysis.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO3: Financial Constraint / Modern Tool / Complex Problems / Meet Time Frame.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO4: Computer Architecture / Cooperation/Teamwork / Resource Management.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO5: Modern Problem solving Technique / Business Skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO6: Communication skills / Decision making skills / Managerial Skill / Environmental constraints / Research Skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
    ],
  },
  {
    code: 'IT-204A',
    name: 'Data & Computer Communications',
    type: 'theory',
    L: 3,
    P: 1,
    C: 0,
    credits: 4,
    objectives: [
      'Equip students with a comprehensive understanding of how computers and devices communicate, forming the foundation of modern networking.',
    ],
    outcomes: [
      'CO1: Understand fundamental concepts and building blocks of computer and communication networks.',
      'CO2: Understand fundamentals of signalling and data transmission.',
      'CO3: Study various transmission media and their characteristics.',
      'CO4: Study data link layer and data link protocols.',
    ],
    units: [
      { no: 1, name: 'Introduction', contents: 'Data Communication components, protocols and standards, transmission mode, network physical structure and topology, network types (LAN, MAN, WAN), Introduction to Internet, principles of protocol layering.', hours: 5 },
      { no: 2, name: 'Network Models', contents: 'Layered architecture, OSI model and TCP/IP suite, OSI vs TCP/IP, addressing (physical, logical, port, specific), network devices (hubs, switches, routers, gateways, modems).', hours: 5 },
      { no: 3, name: 'The Physical Layer', contents: 'Responsibilities of physical layer, data and signals, analog and digital signals, data encoding techniques (digital-digital, analog-digital, analog-analog conversions).', hours: 6 },
      { no: 4, name: 'Physical layer Transmission media', contents: 'Guided & unguided transmission media, multiplexing (FDM, WDM, TDM), switching (circuit, message, packet).', hours: 6 },
      { no: 5, name: 'Introduction to Data link layer', contents: 'Data link layer addressing and design issues: framing, character count, character stuffing, bit stuffing, physical layer coding violation.', hours: 6 },
      { no: 6, name: 'Error Detection & Correction', contents: 'Types of errors, redundancy, detection vs correction, VRC, LRC, CRC, Checksum, Hamming Codes.', hours: 6 },
      { no: 7, name: 'Data Link Layer Protocols', contents: 'Stop & Wait, Unrestricted Stop & Wait, Simplex Stop & Wait, noisy channel protocol, sliding window protocol, Go Back N, Selective Repeat, PPP and HDLC.', hours: 6 },
    ],
    books: [
      'Forouzan, B.A., Data Communications and Networking, Tata McGraw Hill, 2022.',
      'Stallings, W., Data & Computer Communications, Pearson Education Asia, 10th Ed., 2021.',
    ],
    references: [
      'Computer Networks (4th Ed.), A.S. Tanenbaum (PHI).',
      'Data Communications and Networks, Achyut S. Godbole (Tata McGraw Hill).',
    ],
    poMap: [
      { po: 'PSO1: Conceptual knowledge / Practical skills / Innovative skills / Reflective thinking.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO2: Disciplinary knowledge / Critical thinking / Problem solving skills / Analytical reasoning skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO3: Problem solving skills / Analytical reasoning skills / Research skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO4: Team work and cooperation / Decision making skills / Managerial competencies / Communication skills / Leadership qualities.', cos: ['CO4'] },
      { po: 'PSO5: Ethical awareness / Moral values / Technological ethical practices.', cos: [] },
      { po: 'PSO6: Modern technologies / Life long learning / Technological knowledge.', cos: ['CO1', 'CO4'] },
    ],
  },
  {
    code: 'IT-206B',
    name: 'C++ Programming',
    type: 'theory',
    L: 3,
    P: 1,
    C: 0,
    credits: 4,
    objectives: [
      'Familiarize students with object-oriented concepts and develop ability to design C++ programs to solve real-world problems.',
    ],
    outcomes: [
      'CO1: Illustrate concepts of object-oriented programming with C++.',
      'CO2: Write and implement C++ programs using basic constructs and object-oriented concepts effectively.',
      'CO3: Develop critical thinking by analyzing/evaluating approaches to solving programming problems.',
      'CO4: Build good quality software using object-oriented techniques.',
    ],
    units: [
      { no: 1, name: 'Introduction', contents: 'Principle of OOP, terminology, benefits and applications of OOP. C++ tokens, keywords, identifiers, constants, operators, data types, variables, manipulators, expressions and control structures.', hours: 6 },
      { no: 2, name: 'Classes in C++', contents: 'Defining classes, difference between C structure and class, encapsulation, access specifiers, member functions (inside/outside class), array of objects, static data members and member functions, functions (prototyping, inline, friend).', hours: 6 },
      { no: 3, name: 'Constructor and Destructor', contents: 'Use of constructors, types (default, parameterized, copy), constructor overloading, dynamic initialization, destructors, use of const keyword.', hours: 5 },
      { no: 4, name: 'Inheritance', contents: 'Overview, base/derived classes, visibility mode, types of inheritance, constructor/destructor calls, passing parameters to base class, virtual base classes, real-time applications.', hours: 6 },
      { no: 5, name: 'Polymorphism', contents: 'Compile time vs runtime polymorphism, function overloading, operator overloading, pointers and virtual functions (dynamic memory, this pointer, pointers to derived classes, virtual functions, pure virtual functions, abstract classes).', hours: 8 },
      { no: 6, name: 'Console I/O', contents: 'C++ stream classes, unformatted input/output, manipulators, file handling (file stream operations, opening/closing, file modes).', hours: 4 },
      { no: 7, name: 'Exceptions Handling and Templates', contents: 'Exception handling mechanism, templates (class/function), Standard Template Library (STL) containers and other standard libraries.', hours: 5 },
    ],
    books: [
      'The Complete Reference - C++, Tata McGraw Hill.',
      'E. Balagurusamy, Object-Oriented Programming with C++.',
    ],
    references: [
      'Robert Lafore, Object Oriented Programming in Turbo C++.',
      'Yashwant Kanitkar, Let us C++.',
    ],
    poMap: [
      { po: 'PSO1: Conceptual knowledge / Practical skills / Innovative skills / Research skills / Reflective thinking.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO2: Disciplinary knowledge / Critical thinking / Programming skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO3: Problem solving skills / Analytical reasoning skills / Research skills.', cos: ['CO1', 'CO2', 'CO3', 'CO4'] },
      { po: 'PSO4: Team work and cooperation / Decision making skills / Managerial competencies / Communication skills / Leadership qualities.', cos: ['CO4'] },
      { po: 'PSO5: Ethical awareness / Moral values / Technological ethical practices.', cos: ['CO4'] },
      { po: 'PSO6: Modern technologies / Life long learning / Technological knowledge.', cos: ['CO4'] },
    ],
  },
  {
    code: 'IT-207B',
    name: 'C++ Programming Lab',
    type: 'lab',
    L: 0,
    P: 4,
    C: 0,
    credits: 2,
    note: 'Lab assignments (as per syllabus).',
    outcomes: [
      'Implement OOP concepts in C++ through laboratory assignments (classes, inheritance, polymorphism, templates, exceptions, file handling).',
    ],
    units: [
      { no: 1, name: 'Array programs', contents: 'Display minimum, maximum, sum, search and average of elements of an array.' },
      { no: 2, name: 'Student class', contents: 'Define class student (admno, sname, eng/math/science, total) with ctotal(), takedata(), showdata().' },
      { no: 3, name: 'Flight class', contents: 'Class with flight number, destination, distance, fuel; CALFUEL() based on distance; FEEDINFO() and SHOWINFO().' },
      { no: 4, name: 'Matrix operations', contents: 'Menu-driven program: input, display, add, multiply, transpose a matrix.' },
      { no: 5, name: 'Function overloading', contents: 'Calculate volume of sphere, cuboid, cylinder using function overloading.' },
      { no: 6, name: 'Complex class', contents: 'Class complex (real, imaginary) with set(), disp(), sum(); definitions and main().' },
      { no: 7, name: 'Rectangle class', contents: 'Class Rectangle (length, width) with setlength/setwidth, perimeter(), area(), show(), sameArea(); test same area.' },
      { no: 8, name: 'Date class', contents: 'Date class (dd, mm, yy) with constructor and overloaded ++, <<, >> operators.' },
      { no: 9, name: 'Mark sheet', contents: 'Mark sheet for university examination with constructor overloading and overloaded <</>>; auto-generated roll no; grade calculation.' },
      { no: 10, name: 'Distances', contents: 'Menu-driven program for addition/subtraction of distances (m/cm); overload + (member) and - (friend), <</>>.' },
      { no: 11, name: 'Time class', contents: 'Class time (hours, minutes) with overloaded binary +, relational >, <<, >> operators.' },
      { no: 12, name: 'Array class', contents: 'Array class with dynamic memory, copy constructor, destructor, overloaded [] and <</>>.' },
      { no: 13, name: 'Bank Account class', contents: 'Class Bank Account (name, account no, type, balance) with deposit/withdraw/display and a 4-arg constructor (savings default).' },
      { no: 14, name: 'Savings/Current accounts', contents: 'Base account with derived cur_acct and sav_acct; interest, minimum balance, service charge, display/update.' },
      { no: 15, name: 'Employee database', contents: 'Hierarchical classes for employee database; create and retrieve individual information.' },
      { no: 16, name: 'Shape class', contents: 'Base shape (area), derived triangle and rectangle, virtual display_area(); interactive area program.' },
      { no: 17, name: 'Formatted output', contents: 'Read item name/code/cost and produce three-column output with left/right justification, precision 2, fill hyphens.' },
      { no: 18, name: 'EMP database', contents: 'Class EMP (name, ID, contact, address, year, department) with get/put; database of 300 employees; store/retrieve.' },
      { no: 19, name: 'Inventory file', contents: 'Class Inventory operating on STOCK.DAT: add, modify, display items.' },
      { no: 20, name: 'EMP database (repeat)', contents: 'Class EMP with get/put; database of 300 employees; store/retrieve (as assignment 18).' },
      { no: 21, name: 'Function template', contents: 'Function template to find the minimum value in an array.' },
      { no: 22, name: 'Class template vector', contents: 'Class template for a generic vector: create, modify element, multiply by scalar, display (10, 20, 30...).' },
      { no: 23, name: 'Exceptions', contents: 'Read two doubles, division, throw/catch for wrong type and divide-by-zero.' },
    ],
  },
  {
    code: 'IT-208',
    name: 'Comprehensive Viva',
    type: 'viva',
    L: 0,
    P: 0,
    C: 4,
    credits: 4,
    note: 'Comprehensive viva / department panel assessment. No unit-wise content is listed in the syllabus document.',
    outcomes: [
      'Demonstrate holistic understanding of the semester\u2019s theory and laboratory work through viva.',
    ],
    units: [],
    books: [],
  },
];
