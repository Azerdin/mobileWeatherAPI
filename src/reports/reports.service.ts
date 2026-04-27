import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly config: ConfigService) {}

  async sendReport(dto: CreateReportDto): Promise<{ success: boolean; message: string }> {
    const transporter = nodemailer.createTransport({
      host: this.config.get<string>('SMTP_HOST'),
      port: this.config.get<number>('SMTP_PORT') ?? 587,
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
    });

    const subject = dto.cityId
      ? `[WeatherApp] Zgłoszenie błędu – ${dto.cityId}`
      : '[WeatherApp] Zgłoszenie błędu';

    await transporter.sendMail({
      from: this.config.get<string>('SMTP_USER'),
      to: this.config.get<string>('REPORT_EMAIL'),
      subject,
      text: dto.description,
    });

    return { success: true, message: 'Zgłoszenie zostało przyjęte i wysłane.' };
  }
}
