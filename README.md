
project_readme: |
  # 🎓 Learning Management System (LMS)
  Welcome to the **Learning Management System (LMS)**! 🚀 This project is a full-featured LMS where teachers can upload courses, students can purchase and explore them, and admins manage everything. It includes a **User Dashboard**, **Admin Dashboard**, and integrated **Payment Gateway** (Razorpay).

  ## ✅ Features
  - ✅ Admin + User Dashboard  
  - ✅ Course Upload by Teachers  
  - ✅ Course Purchase for Users  
  - ✅ Payment Integration (Razorpay)  
  - ✅ Cloudinary for Image Uploads  
  - ✅ Email Notifications (via SMTP)  
  - ✅ Secure Authentication with JWT  
  - ✅ Role-based Access (Admin, Teacher, Student)

  ## 🚀 Starter Guide
  1️⃣ Clone the repository  
  ```bash
  git clone https://github.com/Kanishkweb/LMS.git  
  cd LMS  
  ```  
  2️⃣ Install dependencies  
  ```bash
  npm install  
  ```  
  3️⃣ Create a `.env` file in the root directory with the following content:  
  ```env
  NODE_ENV=development  
  PORT=5000  

  MONGO_URI=mongodb+srv://<your-mongodb-username>:<your-mongodb-password>.mongodb.net/LMS  

  JWT_SECRET=<your-jwt-secret>  
  JWT_EXPIRY=4420000  

  CLOUDINARY_CLOUD_NAME=<your-cloudinary-cloud-name>  
  CLOUDINARY_API_KEY=<your-cloudinary-api-key>  
  CLOUDINARY_API_SECRET=<your-cloudinary-api-secret>  

  SMPT_SERVICE=gmail  
  SMPT_MAIL=<your-smtp-email>  
  SMPT_PASSWOR=<your-smtp-password>  
  SMPT_PASSWORD=<your-smtp-password>  
  SMPT_HOST=<your-smtp-host>  
  SMPT_PORT=465  

  RAZORPAY_KEY_ID=<your-razorpay-key-id>  
  RAZORPAY_SECRET=<your-razorpay-secret>  
  RAZORPAY_PLAN_ID=<your-razorpay-plan-id>  

  FRONTEND_URL=http://localhost:5173/  

  CONTACT_US_EMAIL=<your-contact-email>  
  ```  
  👉 **Important**: Replace the placeholders with your own credentials. Never share your real `.env` publicly.

  4️⃣ Start the Server  
  ```bash
  npm run dev  
  ```  
  The server will start on `http://localhost:5000`

  ## 🧱 Tech Stack
  - Backend: Node.js, Express.js  
  - Database: MongoDB  
  - Authentication: JWT  
  - File Storage: Cloudinary  
  - Payment: Razorpay  
  - Mailing: SMTP (Gmail)  

  ## ⚠️ Notes
  - `.env` file is in `.gitignore` for security reasons.  
  - Setup your MongoDB Atlas & Cloudinary accounts to get working credentials.  
  - Frontend should run on `http://localhost:5173`.

  ## 🙌 Contribution
  Feel free to fork, modify, or contribute to improve the project! 🌟 Star the repo if you find it helpful.

  ## 📧 Contact
  If you need help, reach out at <your-contact-email>.

  Made with ❤️ by **Kanishk Shakya**
