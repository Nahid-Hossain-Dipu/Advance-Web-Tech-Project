import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PostgresDatabaseProviderModule } from "@/providers/database/postgres/provider.module";
import { AppController } from "@/src/app.controller";
import { AppService } from "@/src/app.service";
import global_config from "@/config/global_config";
import { BullModule } from "@nestjs/bull";

import { UserModule } from "./modules/user/user.module";
import { AuthModule } from "./modules/auth/auth.module";

// My modules
import { RatingModule } from "./modules/rating/rating.module";
import { ReportModule } from "./modules/report/report.module";
import { NotificationModule } from "./modules/notification/notification.module.js";

// Main branch modules
import { BookingModule } from "./modules/booking/booking.module";
import { AreaModule } from "./modules/area/area.module";
import { VehicleModule } from "./modules/vehicle/vehicle.module";
import { VerificationModule } from "./modules/verification/verification.module";
import { TripModule } from "./modules/trip/trip.module";

@Module({
  imports: [
    PostgresDatabaseProviderModule,

    ConfigModule.forRoot({
      isGlobal: true,
      load: [],
    }),

    BullModule.forRoot({
      url: process.env.REDIS_URL,
    }),

    ConfigModule.forRoot({
      isGlobal: true,
      load: [global_config],
    }),

    AuthModule,
    UserModule,

    
    RatingModule,
    ReportModule,
    NotificationModule,

    // Main branch modules
    BookingModule,
    AreaModule,
    VehicleModule,
    VerificationModule,
    TripModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}