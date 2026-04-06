import express from "express";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Permite încorporarea în iframe (Google Sites, etc.)
  app.use((req, res, next) => {
    res.removeHeader("X-Frame-Options");
    res.setHeader("Content-Security-Policy", "frame-ancestors *");
    next();
  });

  app.use(express.json());

  // Email sending endpoint
  app.post("/api/send-email", async (req, res) => {
    try {
      const { clientEmail, clientName, propertyType, purpose } = req.body;

      if (!clientEmail) {
        return res.status(400).json({ error: "Email-ul clientului este obligatoriu." });
      }

      // Check if email credentials are provided
      if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        console.warn("SMTP credentials not configured. Email not sent.");
        return res.status(500).json({ error: "Serviciul de email nu este configurat." });
      }

      const transporter = nodemailer.createTransport({
        service: "gmail", // You can change this or use host/port
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });

      const mailOptions = {
        from: `"Theodoru Evaluări" <${process.env.SMTP_EMAIL}>`,
        to: [clientEmail, "laurentiu@theodoru.ro"],
        replyTo: "laurentiu@theodoru.ro",
        subject: "Confirmare solicitare evaluare imobiliară",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Confirmare Solicitare Evaluare</h2>
            <p>Bună ziua <strong>${clientName || 'Client'}</strong>,</p>
            <p>Vă confirmăm primirea solicitării dumneavoastră pentru serviciile de evaluare imobiliară.</p>
            
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Detalii solicitare:</h3>
              <ul style="list-style-type: none; padding-left: 0;">
                <li><strong>Tip proprietate:</strong> ${propertyType || 'Nespecificat'}</li>
                <li><strong>Scop evaluare:</strong> ${purpose || 'Nespecificat'}</li>
              </ul>
            </div>
            
            <p>Vom analiza cererea și vă vom contacta în cel mai scurt timp posibil pentru a stabili următorii pași.</p>
            
            <p>Cu stimă,<br>
            <strong>Echipa Theodoru Evaluări</strong><br>
            <a href="https://www.theodoru.ro">www.theodoru.ro</a></p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.status(200).json({ success: true, message: "Email trimis cu succes." });
    } catch (error) {
      console.error("Eroare la trimiterea emailului:", error);
      res.status(500).json({ error: "A apărut o eroare la trimiterea emailului." });
    }
  });

  // Endpoint pentru verificarea conexiunii SMTP
  app.get("/api/verify-smtp", async (req, res) => {
    try {
      if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        return res.json({ 
          status: "error", 
          message: "Variabilele SMTP_EMAIL sau SMTP_PASSWORD nu sunt setate în Secrets." 
        });
      }
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });
      await transporter.verify();
      res.json({ status: "success", message: "Conexiunea SMTP funcționează perfect!" });
    } catch (error: any) {
      res.json({ status: "error", message: error.message || "Eroare necunoscută la conectarea SMTP." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
