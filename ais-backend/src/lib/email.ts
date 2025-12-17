import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.CLUB_EMAIL,
    pass: process.env.CLUB_EMAIL_PASSWORD
  }
});

export class EmailService {
  /**
   * Send welcome email to new user
   */
  static async sendWelcomeEmail(
    email: string,
    firstName: string,
    lastName: string
  ): Promise<void> {
    try {
      await transporter.sendMail({
        from: process.env.CLUB_EMAIL,
        to: email,
        subject: 'Welcome to AIS Club!',
        html: `
          <h1>Welcome ${firstName} ${lastName}!</h1>
          <p>Thank you for registering with AIS Club.</p>
          <p>Your account is currently pending activation. An administrator will review your registration shortly.</p>
          <p>You will receive another email once your account is activated.</p>
          <br>
          <p>Best regards,</p>
          <p>AIS Club Team</p>
        `
      });
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't throw error, just log it
    }
  }

  /**
   * Send account activation email
   */
  static async sendActivationEmail(
    email: string,
    firstName: string,
    lastName: string
  ): Promise<void> {
    try {
      await transporter.sendMail({
        from: process.env.CLUB_EMAIL,
        to: email,
        subject: 'Your AIS Club Account Has Been Activated!',
        html: `
          <h1>Congratulations ${firstName} ${lastName}!</h1>
          <p>Your AIS Club account has been activated.</p>
          <p>You can now log in and access all features of the platform.</p>
          <br>
          <p>Best regards,</p>
          <p>AIS Club Team</p>
        `
      });
      console.log(`Activation email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send activation email:', error);
    }
  }

  /**
   * Send admin promotion email
   */
  static async sendAdminPromotionEmail(
    email: string,
    firstName: string,
    lastName: string
  ): Promise<void> {
    try {
      await transporter.sendMail({
        from: process.env.CLUB_EMAIL,
        to: email,
        subject: 'You Have Been Promoted to Admin',
        html: `
          <h1>Congratulations ${firstName} ${lastName}!</h1>
          <p>You have been promoted to Administrator in AIS Club.</p>
          <p>You now have access to administrative features and can manage the platform.</p>
          <br>
          <p>Best regards,</p>
          <p>AIS Club Team</p>
        `
      });
      console.log(`Admin promotion email sent to ${email}`);
    } catch (error) {
      console.error('Failed to send admin promotion email:', error);
    }
  }
}
