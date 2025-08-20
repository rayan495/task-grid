import nodemailer from 'nodemailer';

export async function POST(req) {
    try {
        const body = await req.json();
        const { name, email, message } = body;

        if (!name || !email || !message) {
            return new Response(JSON.stringify({ message: 'Missing required fields' }), {
                status: 400,
            });
        }


        console.log('EMAIL_USER:', process.env.EMAIL_USER);
        console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '****' : 'undefined');


        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });


        await transporter.verify();
        console.log('SMTP transporter verified.');


        await transporter.sendMail({
            from: `"${name}" <${email}>`,
            to: 'rayansleimen36@gmail.com', // your email
            subject: 'New Contact Form Message',
            text: `
You have a new message from your contact form:

Name: ${name}
Email: ${email}
Message: ${message}
      `,
        });

        return new Response(JSON.stringify({ message: 'Email sent successfully' }), { status: 200 });
    } catch (error) {
        console.error('Email sending error:', error);
        return new Response(JSON.stringify({ message: 'Error sending email', error: error.message }), { status: 500 });
    }
}
