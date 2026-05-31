// server/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Vacancy = require('./models/Vacancy');
const Application = require('./models/Application');
const ChatThread = require('./models/ChatThread');
const Message = require('./models/Message');
const ReferenceItem = require('./models/ReferenceItem');
const Resume = require('./models/Resume');
const Report = require('./models/Report');
const Notification = require('./models/Notification');
const AuditLog = require('./models/AuditLog');

const usersData = require('./fixtures/users.json');
const vacanciesData = require('./fixtures/vacancies.json');
const filterVacanciesData = require('./fixtures/filterVacancies.json');
const referencesData = require('./fixtures/references.json');

const EXPERIENCES = ['no_experience', '1-3', '3-6', '6+'];
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'internship', 'freelance', 'project'];
const WORK_FORMATS = ['office', 'remote', 'hybrid'];
const SCHEDULES = ['5/2', 'flexible', 'shifts', 'night', 'rotational'];
const SENIORITIES = ['junior', 'middle', 'senior', 'lead'];
const COMPANY_SIZES = ['1-10', '10-50', '50-200', '200+'];

function enrichVacancyFields(v, index) {
  const publishedDaysAgo = index % 30;
  const publishedAt = new Date();
  publishedAt.setDate(publishedAt.getDate() - publishedDaysAgo);

  return {
    ...v,
    status: v.status || 'approved',
    isActive: v.isActive !== false,
    hidden: v.hidden || false,
    publishedAt: v.publishedAt || publishedAt,
    experience: v.experience || EXPERIENCES[index % EXPERIENCES.length],
    employmentType: v.employmentType || EMPLOYMENT_TYPES[index % EMPLOYMENT_TYPES.length],
    workFormat: v.workFormat || WORK_FORMATS[index % WORK_FORMATS.length],
    schedule: v.schedule || SCHEDULES[index % SCHEDULES.length],
    seniority: v.seniority || SENIORITIES[index % SENIORITIES.length],
    companySize: v.companySize || COMPANY_SIZES[index % COMPANY_SIZES.length],
    urgentHiring: v.urgentHiring ?? (index % 7 === 0),
    relocation: v.relocation ?? (index % 11 === 0),
    visaSponsorship: v.visaSponsorship ?? (index % 13 === 0),
    isPaidPlacement: v.isPaidPlacement ?? (index % 17 === 0),
  };
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Vacancy.deleteMany({}),
    Application.deleteMany({}),
    ChatThread.deleteMany({}),
    Message.deleteMany({}),
    ReferenceItem.deleteMany({}),
    Resume.deleteMany({}),
    Report.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  console.log('Cleared collections');

  const users = [];
  for (const u of usersData) {
    const hash = await bcrypt.hash(u.password, 10);
    users.push(await User.create({ ...u, password: hash }));
  }
  console.log(`Created ${users.length} users`);

  const employers = users.filter(u => u.role === 'employer');
  const candidates = users.filter(u => u.role === 'candidate');
  const admins = users.filter(u => u.role === 'admin');

  const allVacancyFixtures = [...vacanciesData, ...filterVacanciesData];
  const vacancies = [];
  for (let i = 0; i < allVacancyFixtures.length; i++) {
    const raw = allVacancyFixtures[i];
    const { employerIndex, ...rest } = enrichVacancyFields(raw, i);
    const vacancy = await Vacancy.create({
      ...rest,
      employer: employers[employerIndex % employers.length]._id,
    });
    vacancies.push(vacancy);
  }
  console.log(`Created ${vacancies.length} vacancies`);

  for (const ref of referencesData) {
    await ReferenceItem.create(ref);
  }
  console.log(`Created ${referencesData.length} reference items`);

  const resumes = [];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const statuses = ['approved', 'pending', 'approved'];
    resumes.push(await Resume.create({
      candidate: c._id,
      title: `${c.name} — резюме`,
      summary: `Опыт работы в ${c.city}. Навыки: ${(c.skills || []).join(', ')}`,
      skills: c.skills || [],
      experienceYears: 1 + i,
      city: c.city,
      status: statuses[i % statuses.length],
      spamScore: i === 1 ? 0.8 : 0.1,
    }));
  }
  console.log(`Created ${resumes.length} resumes`);

  const reportTargets = [
    { targetType: 'vacancy', targetId: vacancies[0]._id },
    { targetType: 'user', targetId: employers[0]._id },
    { targetType: 'resume', targetId: resumes[0]._id },
  ];
  for (let i = 0; i < reportTargets.length; i++) {
    await Report.create({
      reporter: candidates[i]._id,
      ...reportTargets[i],
      reason: 'spam',
      description: 'Подозрительный контент / дубликат',
      status: i === 0 ? 'open' : 'reviewing',
    });
  }
  console.log('Created sample reports');

  await Notification.create({
    type: 'announcement',
    title: 'Добро пожаловать в РАБОТА KG',
    body: 'Платформа обновлена: расширенные фильтры и админ-панель.',
    audience: 'all',
    createdBy: admins[0]._id,
    status: 'sent',
    sentAt: new Date(),
  });
  await Notification.create({
    type: 'system',
    title: 'Новые отклики',
    body: 'Проверьте отклики на ваши вакансии.',
    audience: 'employers',
    createdBy: admins.find(a => a.adminRole === 'content_manager')?._id || admins[0]._id,
    status: 'draft',
  });
  console.log('Created sample notifications');

  const appPairs = [
    { c: 0, v: 0 }, { c: 0, v: 1 }, { c: 0, v: 2 },
    { c: 1, v: 0 }, { c: 1, v: 3 }, { c: 1, v: 5 },
    { c: 2, v: 2 }, { c: 2, v: 8 },
  ];

  const applications = [];
  for (const pair of appPairs) {
    const vacancy = vacancies[pair.v];
    if (!vacancy) continue;
    applications.push(await Application.create({
      vacancy: vacancy._id,
      candidate: candidates[pair.c]._id,
      employer: vacancy.employer,
      coverLetter: 'Здравствуйте! Очень заинтересован в данной позиции.',
    }));
  }
  console.log(`Created ${applications.length} applications`);

  const threads = [];
  for (let i = 0; i < Math.min(4, applications.length); i++) {
    const app = applications[i];
    const vacancy = vacancies[appPairs[i].v];
    threads.push(await ChatThread.create({
      application: app._id,
      candidate: candidates[appPairs[i].c]._id,
      employer: vacancy.employer,
      vacancy: vacancy._id,
    }));
  }
  console.log(`Created ${threads.length} chat threads`);

  const msgTemplates = [
    ['Здравствуйте! Очень заинтересован в вашей вакансии.', 'Добрый день! Расскажите подробнее о вашем опыте.', 'Опыт 3 года, готов к интервью!'],
    ['Добрый день! Хочу откликнуться на вакансию.', 'Хорошо, пришлите ваше резюме.', 'Уже отправил на email.'],
    ['Привет! Видел вашу вакансию.', 'Когда вы можете начать?', 'Готов на следующей неделе!'],
    ['Хочу обсудить условия.', 'Задавайте вопросы.', 'Возможна ли удалёнка?'],
  ];

  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    const candidateId = candidates[appPairs[i].c]._id;
    const employerId = vacancies[appPairs[i].v].employer;
    const senders = [candidateId, employerId, candidateId];
    for (let j = 0; j < 3; j++) {
      await Message.create({ thread: thread._id, sender: senders[j], text: msgTemplates[i][j] });
    }
  }
  console.log('Created 12 messages');

  await AuditLog.create({
    actor: admins[0]._id,
    action: 'seed.complete',
    entity: 'System',
    meta: { vacancies: vacancies.length, users: users.length },
  });

  console.log('\n=== SEED COMPLETE ===');
  console.log('Test credentials:');
  users.forEach(u => {
    const extra = u.adminRole ? ` (${u.adminRole})` : '';
    console.log(`  ${u.role}${extra}: ${u.email} / pass1234`);
  });
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
