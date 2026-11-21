
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Rating } from "./entities/rating.entity";
import { Trip } from "../trip/entities/trip.entity";
import { Booking } from "../booking/entities/booking.entity";

import { RatingService } from "./rating.service";
import { RatingController } from "./rating.controller";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Rating,
            Trip,
            Booking,
        ]),
    ],
    controllers: [RatingController],
    providers: [RatingService],
})
export class RatingModule {}
