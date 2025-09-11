🎓 Learning Management System (LMS)

Welcome to the Learning Management System (LMS)! 🚀
This project is a full-featured LMS where teachers can upload courses, students can purchase and explore them, and admins manage everything.
It includes a User Dashboard, Admin Dashboard, and integrated Payment Gateway (Razorpay).

✅ Features

✅ Admin + User Dashboard

✅ Course Upload by Teachers

✅ Course Purchase for Users

✅ Payment Integration (Razorpay)

✅ Cloudinary for Image Uploads

✅ Email Notifications (via SMTP)

✅ Secure Authentication with JWT

✅ Role-based Access (Admin, Teacher, Student)

🚀 Starter Guide
1️⃣ Clone the repository
git clone https://github.com/Kanishkweb/LMS.git
cd LMS

2️⃣ Install dependencies
npm install

3️⃣ Create a .env file in the root directory

Create a file named .env and add the following structure:

NODE_ENV=development
PORT=5000

MONGO_URI=mongodb+srv://<username>:<password>.mongodb.net/LMS

JWT_SECRET=Mynameiskanishk
JWT_EXPIRY=4420000

CLOUDINARY_CLOUD_NAME=dhurzy9wn
CLOUDINARY_API_KEY=646489566155487
CLOUDINARY_API_SECRET=9D9cp_in4xzEPYDO530WG9no-mE

SMPT_SERVICE=gmail
SMPT_MAIL=kanishkPebtest@gmail.com
SMPT_PASSWOR=KaniLhk@web@test
SMPT_PASSWORD=ihzPzrihrafgpukv
SMPT_HOST=smpt.gmail.com
SMPT_PORT=465

RAZORPAY_KEY_ID=rzp_test_ClOMkL208BcIl9
RAZORPAY_SECRET=wFZ06JRQt2qjQv01oJ0WGeb8
RAZORPAY_PLAN_ID=plan_MowaXlI80EeBAi

FRONTEND_URL=http://localhost:5173/

CONTACT_US_EMAIL=kanishkshaka1@gmail.com


👉 Important:

Replace MONGO_URI credentials with your own MongoDB Atlas URI.

Secure your sensitive keys and never share .env publicly.

4️⃣ Start the Server
npm run dev


Server will start on http://localhost:5000

🧱 Tech Stack

Backend: Node.js, Express.js

Database: MongoDB

Authentication: JWT

File Storage: Cloudinary

Payment: Razorpay

Mailing: SMTP (Gmail)

⚠️ Notes

The .env file is included in .gitignore for security reasons.

Make sure you set up your MongoDB Atlas account and Cloudinary account to get valid credentials.

For the frontend, run on http://localhost:5173 (this can be your own React or Vue app).

🙌 Contribution

Feel free to fork, modify, or contribute to improve the project!
🌟 Star the repo if you find it helpful.

📧 Contact

If you need any help, reach out at 👉 kanishkshaka1@gmail.com

Made with ❤️ by Kanishk Shakya
