require ('dotenv').config()
 const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
    host:'smtp.gmail.com',
    port:465,
    secure:true,
    auth:{
        user:process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASS,
    },
});

const sendEmail = async (toString,subject,html) => {
    const mailOptions = {
        from:`"Black Terry" <${process.env.EMAIL_USER}>`,
        to:toString,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("email sent:" ,info.messageId);

    }catch (err){
        console.error("email sending error:", err.message);
    }
};

module.exports = sendEmail;