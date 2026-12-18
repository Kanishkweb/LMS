import User from "../models/userModel.js";
import AppError from "../utils/errorUtils.js";
import sendEmail from "../utils/sendMail.js";
/**
 * @contactUs {*} req
 * @param {*} res
 * @returns  email
 */
export const contactUs = async (req, res, next) => {
  // Destrudcturing the required data from req.body
  try {
    const { name, email, message } = req.body;
    console.log(name, email, message);
    // Cheaking if value are vaild

    if (!name || !email || !message) {
      return next(new AppError("Name ,Email , Message are required"));
    }

    try {
      const subject = "Contact Us Form";
      const textMessage = `
Contact Form Submission:
------------------------

Name: ${name}
Email: ${email}
Message: 
${message}

Thank you for contacting us!
`;

      // Await the send email
      const options = {
        email: process.env.CONTACT_US_EMAIL,
        subject: subject,
        message: textMessage,
      };

      await sendEmail(options);
      // After sending the email successfully
      res
        .status(200)
        .json({ success: true, message: "Email sent successfully" });
    } catch (error) {
      return next(new AppError(error.message, 400));
    }
  } catch (error) {
    return next(new AppError(error.message, 400));
  }
};

/**
 * @USER_STATS_ADMIN
 * @ROUTE @GET {{URL}}/api/v1/admin/stats/users
 * @ACCESS Private(ADMIN ONLY)
 */
export const userStats = async (req, res, next) => {
  try {
    const allUserCount = await User.countDocuments();

    const subscribedUsersCount = await User.countDocuments({
      "subscription.status": "active", // subscription.status means we are going inside an object and we have to put this in quotes
    });

    res.status(200).json({
      success: true,
      message: "All registered users count",
      allUserCount,
      subscribedUsersCount,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to fetch stats", 500));
  }
};
