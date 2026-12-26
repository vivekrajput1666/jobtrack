import 'server-only';
import { addDays } from './config';

// Shown in the demo. All companies and details are made up.
export const SAMPLE_RESUME = `Aarav Demo
Full stack web developer (fresher)

Skills: JavaScript, React, Node.js, Express, MongoDB, HTML, CSS, Tailwind, Git

Projects
Student Feedback Form: React and Express app where students send feedback and an admin reviews it. MongoDB for storage, email alerts with Nodemailer.
Grocery Store: shopping site with a cart, search and live totals. JavaScript and Tailwind.

Education
B.Com, 2025. Completed a full stack web development course, 2026.`;

export function sampleJobs(now) {
  return [
    {
      company: 'Neelgiri Software', title: 'Junior React Developer', location: 'Remote', salary: '$38,000 a year',
      status: 'interview', closed: false, applied_on: addDays(now, -12), follow_up_on: now,
      notes: 'HR round done. Technical round next: revise hooks and the feedback form project.',
      description: 'We need a junior developer to build screens for our school management product. You should know React, JavaScript and REST APIs, and be comfortable with Git. TypeScript and unit testing are a plus. Freshers with good projects are welcome.',
      match: {
        score: 74,
        summary: 'Your React and Express projects are close to what this team builds. TypeScript and testing are the main gaps.',
        matched: ['React', 'JavaScript', 'REST APIs', 'Git'],
        missing: [
          { skill: 'TypeScript', fix: 'Convert the feedback form project to TypeScript and mention it in your resume.' },
          { skill: 'Unit testing', fix: 'Write five tests for the cart totals in the grocery project.' },
        ],
        edits: ['In the feedback form project, say that you designed the REST API yourself, if you did.'],
      },
      cover_letter: `Dear hiring team,

Building clear screens for schools is close to the first real project I finished. My Student Feedback Form is a React and Express app where students send feedback and an admin reviews it. I planned the screens, wrote the API and stored the answers in MongoDB.

I also built a grocery store site with a cart, search and live totals. It taught me to keep state simple and to fix the small things people notice, such as a total that updates late.

I am early in my career and I have not used TypeScript at work yet. I have started moving the feedback project to it so that I can be useful to your team sooner.

I would be glad to walk you through either project.

Regards,
Aarav Demo`,
      questions: [
        { question: 'When does a React component render again?', hint: 'Talk about state, props and context changing. Give an example from the cart totals in your grocery project.' },
        { question: 'How did you design the API for the feedback form?', hint: 'Name the routes, what each one returns and how you handled a bad request.' },
        { question: 'Tell us about a bug that took you a long time to fix.', hint: 'Say what you saw, what you tried and what you would do faster next time.' },
      ],
    },
    {
      company: 'Kaveri Labs', title: 'Full Stack Intern', location: 'Berlin', salary: '€1,400 a month',
      status: 'applied', closed: false, applied_on: addDays(now, -8), follow_up_on: addDays(now, -1), notes: '',
      description: 'Six month internship. Work with Node.js, Express and MongoDB on internal tools. React is useful. You will write APIs, fix bugs and join daily calls.',
      match: null,
    },
    {
      company: 'Mango Street Studio', title: 'Frontend Developer', location: 'Manchester', salary: '',
      status: 'saved', closed: false, applied_on: null, follow_up_on: null, notes: 'Portfolio link needed before applying.',
      description: 'Build landing pages and small web apps for clients. Strong HTML, CSS, JavaScript and Tailwind. An eye for spacing and type matters more than years of experience.',
      match: null,
    },
    {
      company: 'Teesta Commerce', title: 'Web Developer', location: 'Bengaluru', salary: '',
      status: 'applied', closed: true, applied_on: addDays(now, -25), follow_up_on: null, notes: 'They wanted 2 years of experience.',
      description: 'Maintain our online store. PHP, Laravel, MySQL and JavaScript. Two years of experience needed.',
      match: null,
    },
  ];
}
