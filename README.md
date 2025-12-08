# LMS Backend Assignment – Category, SubCategory, Course

This project is a backend implementation for managing **Categories**, **SubCategories**, and **Courses** using **Node.js, Express, and MongoDB (Mongoose)**. It is built to satisfy the assignment requirements shared by LNJB / Anchal Tandon.

---

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- Joi (request validation – DTO-like)
- Morgan (logging)
- CORS

---

## Project Structure

```txt
src/
  app.js
  server.js
  configs/
    db.js
  middleware/
    validate.js
    validateQuery.js
    validateCourseRelations.js
  routes/
    index.js
  modules/
    category/
      category.model.js
      category.controller.js
      category.service.js  (if used)
      category.validation.js
      category.routes.js
    subCategory/
      subCategory.model.js
      subCategory.controller.js
      subCategory.validation.js
      subCategory.routes.js
    course/
      course.model.js
      course.controller.js
      course.validation.js
      course.routes.js



---

## ⚙️ Environment Variables

Create a `.env` file in your root directory:

```env
MONGO_URI=mongodb://127.0.0.1:27017/lms_assignment
PORT=3000

Install dependencies:

npm install

Start in development mode:

npm run dev

