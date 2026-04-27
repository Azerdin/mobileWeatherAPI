import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { ReportsService } from './reports.service';

jest.mock('nodemailer');

describe('ReportsService', () => {
  let service: ReportsService;
  const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-id' });

  beforeEach(async () => {
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail: mockSendMail });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              const config: Record<string, string> = {
                SMTP_HOST: 'smtp.test.com',
                SMTP_PORT: '587',
                SMTP_USER: 'test@test.com',
                SMTP_PASS: 'password',
                REPORT_EMAIL: 'admin@test.com',
              };
              return config[key];
            },
          },
        },
      ],
    }).compile();
    service = module.get<ReportsService>(ReportsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should send email and return success', async () => {
    const result = await service.sendReport({
      description: 'Błąd w danych pogodowych dla Krakowa',
      cityId: 'krakow',
    });
    expect(result.success).toBe(true);
    expect(mockSendMail).toHaveBeenCalledTimes(1);
    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({ subject: expect.stringContaining('krakow') }),
    );
  });

  it('should use generic subject when cityId is omitted', async () => {
    await service.sendReport({ description: 'Ogólny problem z aplikacją' });
    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({ subject: '[WeatherApp] Zgłoszenie błędu' }),
    );
  });
});
