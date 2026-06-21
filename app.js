const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = 5000;

// Store courses.json in the same folder as this app.js file.
const COURSES_FILE = path.join(__dirname, 'courses.json');

// These are the only status values the API accepts.
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];

// This middleware lets Express read JSON request bodies.
app.use(express.json());

// Create courses.json automatically with an empty array if it does not exist.
async function ensureCoursesFile() {
  try {
    await fs.access(COURSES_FILE);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(COURSES_FILE, '[]', 'utf8');
      return;
    }

    // Re-throw unexpected file errors so the error handler can respond.
    throw error;
  }
}

// Read all courses from courses.json.
async function readCourses() {
  await ensureCoursesFile();

  try {
    const data = await fs.readFile(COURSES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    error.message = `Could not read courses file: ${error.message}`;
    throw error;
  }
}

// Save the full courses array back to courses.json.
async function writeCourses(courses) {
  try {
    await fs.writeFile(COURSES_FILE, JSON.stringify(courses, null, 2), 'utf8');
  } catch (error) {
    error.message = `Could not write courses file: ${error.message}`;
    throw error;
  }
}

// Check whether a date is exactly in YYYY-MM-DD format and is a real date.
function isValidTargetDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Validate the fields needed to create or update a course.
function validateCourseInput(course) {
  const errors = [];

  if (typeof course.name !== 'string' || course.name.trim() === '') {
    errors.push('name is required.');
  }

  if (typeof course.description !== 'string' || course.description.trim() === '') {
    errors.push('description is required.');
  }

  if (!isValidTargetDate(course.target_date)) {
    errors.push('target_date is required and must use YYYY-MM-DD format.');
  }

  if (!VALID_STATUSES.includes(course.status)) {
    errors.push(`status is required and must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  return errors;
}

// Generate the next id by finding the highest current id and adding 1.
function getNextId(courses) {
  if (courses.length === 0) {
    return 1;
  }

  return Math.max(...courses.map((course) => course.id)) + 1;
}

// Small welcome route so users can see the API is running in a browser.
app.get('/', (req, res) => {
  res.json({
    message: 'CodeCraftHub API is running.',
    endpoints: [
      'POST /api/courses',
      'GET /api/courses',
      'GET /api/courses/:id',
      'PUT /api/courses/:id',
      'DELETE /api/courses/:id'
    ]
  });
});

// POST /api/courses - Add a new course.
app.post('/api/courses', async (req, res, next) => {
  try {
    const errors = validateCourseInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const courses = await readCourses();

    const newCourse = {
      id: getNextId(courses),
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      target_date: req.body.target_date,
      status: req.body.status,
      created_at: new Date().toISOString()
    };

    courses.push(newCourse);
    await writeCourses(courses);

    res.status(201).json(newCourse);
  } catch (error) {
    next(error);
  }
});

// GET /api/courses - Get all courses.
app.get('/api/courses', async (req, res, next) => {
  try {
    const courses = await readCourses();
    res.json(courses);
  } catch (error) {
    next(error);
  }
});

// GET /api/courses/stats - Get course totals grouped by status.
app.get('/api/courses/stats', async (req, res, next) => {
  try {
    const courses = await readCourses();

    const stats = {
      total: courses.length,
      by_status: {
        'Not Started': 0,
        'In Progress': 0,
        Completed: 0
      }
    };

    courses.forEach((course) => {
      if (Object.prototype.hasOwnProperty.call(stats.by_status, course.status)) {
        stats.by_status[course.status] += 1;
      }
    });

    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/courses/:id - Get one specific course by id.
app.get('/api/courses/:id', async (req, res, next) => {
  try {
    const courses = await readCourses();
    const course = courses.find((item) => item.id === Number(req.params.id));

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    res.json(course);
  } catch (error) {
    next(error);
  }
});

// PUT /api/courses/:id - Update a course by replacing its editable fields.
app.put('/api/courses/:id', async (req, res, next) => {
  try {
    const errors = validateCourseInput(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const courses = await readCourses();
    const courseIndex = courses.findIndex((item) => item.id === Number(req.params.id));

    if (courseIndex === -1) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const existingCourse = courses[courseIndex];
    const updatedCourse = {
      id: existingCourse.id,
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      target_date: req.body.target_date,
      status: req.body.status,
      created_at: existingCourse.created_at
    };

    courses[courseIndex] = updatedCourse;
    await writeCourses(courses);

    res.json(updatedCourse);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/courses/:id - Delete a course by id.
app.delete('/api/courses/:id', async (req, res, next) => {
  try {
    const courses = await readCourses();
    const courseIndex = courses.findIndex((item) => item.id === Number(req.params.id));

    if (courseIndex === -1) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const [deletedCourse] = courses.splice(courseIndex, 1);
    await writeCourses(courses);

    res.json({
      message: 'Course deleted successfully.',
      course: deletedCourse
    });
  } catch (error) {
    next(error);
  }
});

// Return a clear 404 response for routes that do not exist.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Central error handler for file read/write errors and other unexpected errors.
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: 'Server error.',
    details: error.message
  });
});

app.listen(PORT, () => {
  console.log(`CodeCraftHub API running at http://localhost:${PORT}`);
});
