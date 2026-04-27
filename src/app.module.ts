import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CitiesModule } from './cities/cities.module';
import { WeatherModule } from './weather/weather.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CitiesModule,
    WeatherModule,
    ReportsModule,
  ],
})
export class AppModule {}
