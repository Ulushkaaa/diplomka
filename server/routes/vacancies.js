// server/routes/vacancies.js
const router = require('express').Router();
const Vacancy = require('../models/Vacancy');
const auth = require('../middleware/auth');
const { buildVacancyFilter, buildVacancySort } = require('../utils/vacancyQuery');

// Public: list with advanced filters + pagination
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = buildVacancyFilter(req.query, { publicOnly: true });
    const sort = buildVacancySort(req.query.sort);

    const [vacancies, total] = await Promise.all([
      Vacancy.find(filter).populate('employer', 'name').sort(sort).skip(skip).limit(limit),
      Vacancy.countDocuments(filter),
    ]);

    res.json({
      data: vacancies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Filter options for UI
router.get('/meta/filters', async (_req, res) => {
  res.json({
    experience: [
      { value: 'no_experience', label: 'Без опыта' },
      { value: '1-3', label: '1–3 года' },
      { value: '3-6', label: '3–6 лет' },
      { value: '6+', label: '6+ лет' },
    ],
    employmentType: [
      { value: 'full_time', label: 'Полная занятость' },
      { value: 'part_time', label: 'Частичная' },
      { value: 'internship', label: 'Стажировка' },
      { value: 'freelance', label: 'Фриланс' },
      { value: 'project', label: 'Проектная' },
    ],
    workFormat: [
      { value: 'office', label: 'Офис' },
      { value: 'remote', label: 'Удалённо' },
      { value: 'hybrid', label: 'Гибрид' },
    ],
    schedule: [
      { value: '5/2', label: '5/2' },
      { value: 'flexible', label: 'Гибкий' },
      { value: 'shifts', label: 'Сменный' },
      { value: 'night', label: 'Ночной' },
      { value: 'rotational', label: 'Вахта' },
    ],
    seniority: [
      { value: 'junior', label: 'Junior' },
      { value: 'middle', label: 'Middle' },
      { value: 'senior', label: 'Senior' },
      { value: 'lead', label: 'Lead' },
    ],
    companySize: [
      { value: '1-10', label: '1–10' },
      { value: '10-50', label: '10–50' },
      { value: '50-200', label: '50–200' },
      { value: '200+', label: '200+' },
    ],
    publishedWithin: [
      { value: '24h', label: 'За 24 часа' },
      { value: '3d', label: 'За 3 дня' },
      { value: 'week', label: 'За неделю' },
      { value: 'month', label: 'За месяц' },
    ],
    sort: [
      { value: 'newest', label: 'Сначала новые' },
      { value: 'salary_high', label: 'По убыванию зарплаты' },
      { value: 'salary_low', label: 'По возрастанию зарплаты' },
      { value: 'relevance', label: 'По релевантности' },
    ],
  });
});

// Public: single vacancy
router.get('/:id', async (req, res) => {
  try {
    if (req.params.id === 'meta') return res.status(404).json({ error: 'Not found' });
    const v = await Vacancy.findOne({
      _id: req.params.id,
      isActive: true,
      hidden: { $ne: true },
      status: 'approved',
    }).populate('employer', 'name email');
    if (!v) return res.status(404).json({ error: 'Not found' });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: create vacancy
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'employer') return res.status(403).json({ error: 'Only employers' });
    const body = { ...req.body, employer: req.user.id, status: 'pending', publishedAt: new Date() };
    const v = await Vacancy.create(body);
    res.status(201).json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Employer: delete vacancy
router.delete('/:id', auth, async (req, res) => {
  try {
    const v = await Vacancy.findOne({ _id: req.params.id, employer: req.user.id });
    if (!v) return res.status(404).json({ error: 'Not found' });
    await v.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
