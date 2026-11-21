import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    ConflictException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CreateRatingDto } from "./dto/create-rating.dto";
import { UpdateRatingDto } from "./dto/update-rating.dto";
import { Rating } from "./entities/rating.entity";
import { Trip, TripStatus } from "../trip/entities/trip.entity";
import { Booking } from "../booking/entities/booking.entity";
import { BookingStatus } from "../booking/enums/booking-status.enum";

@Injectable()
export class RatingService {
    constructor(
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,

    @InjectRepository(Trip)
    private readonly tripRepository: Repository<Trip>,

    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
) {}

    async createRating(raterId: string, dto: CreateRatingDto) {

    // 1. Prevent self-rating
    if (raterId === dto.ratee_id) {
        throw new ForbiddenException(
            "You cannot give a rating to yourself",
        );
    }

    // 2. Check whether trip exists
    const trip = await this.tripRepository.findOne({
        where: {
            id: dto.trip_id,
        },
    });

    if (!trip) {
        throw new NotFoundException("Trip not found");
    }

    // 3. Check whether trip is completed
    if (trip.status !== TripStatus.COMPLETED) {
        throw new ForbiddenException(
            "You can only rate users after trip completion",
        );
    }

    // 4. Check whether rater and ratee are actual trip participants
    const isDriverRatingPassenger =
        trip.driver_id === raterId;

    const isPassengerRatingDriver =
        trip.driver_id === dto.ratee_id;

    const passengerId = isDriverRatingPassenger
        ? dto.ratee_id
        : raterId;

    const validDirection =
        isDriverRatingPassenger || isPassengerRatingDriver;

    if (!validDirection) {
        throw new ForbiddenException(
            "Only the trip driver and passenger can rate each other",
        );
    }

    // 5. Check accepted booking
    const booking = await this.bookingRepository
        .createQueryBuilder("booking")
        .innerJoin("booking.passenger", "passenger")
        .where("booking.tripId = :tripId", {
            tripId: dto.trip_id,
        })
        .andWhere("passenger.id = :passengerId", {
            passengerId,
        })
        .andWhere("booking.status = :status", {
            status: BookingStatus.ACCEPTED,
        })
        .getOne();

    if (!booking) {
        throw new ForbiddenException(
            "You are not an actual participant of this trip",
        );
    }

    // 6. Check duplicate rating
    const existingRating = await this.ratingRepository.findOne({
        where: {
            trip_id: dto.trip_id,
            rater_id: raterId,
        },
    });

    if (existingRating) {
        throw new ConflictException(
            "You have already rated this trip",
        );
    }

    // 7. Create rating
    const rating = this.ratingRepository.create({
        ...dto,
        rater_id: raterId,
    });

    return await this.ratingRepository.save(rating);
}
    async getAllRatings(page: number = 1, limit: number = 10) {
        page = Math.max(1, page);
        limit = Math.max(1, Math.min(100, limit));

        const [ratings, total] = await this.ratingRepository.findAndCount({
            order: {
                created_at: "DESC",
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: ratings,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getRatingsByUser(
        userId: string,
        page: number = 1,
        limit: number = 10,
    ) {
        page = Math.max(1, page);
        limit = Math.max(1, Math.min(100, limit));

        const [ratings, total] = await this.ratingRepository.findAndCount({
            where: {
                ratee_id: userId,
            },
            order: {
                created_at: "DESC",
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: ratings,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getRatingsByTrip(
        tripId: string,
        page: number = 1,
        limit: number = 10,
    ) {
        page = Math.max(1, page);
        limit = Math.max(1, Math.min(100, limit));

        const [ratings, total] = await this.ratingRepository.findAndCount({
            where: {
                trip_id: tripId,
            },
            order: {
                created_at: "DESC",
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: ratings,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async updateRating(
        ratingId: string,
        userId: string,
        dto: UpdateRatingDto,
    ) {
        const rating = await this.ratingRepository.findOne({
            where: {
                id: ratingId,
            },
        });

        if (!rating) {
            throw new NotFoundException("Rating not found");
        }

        if (rating.rater_id !== userId) {
            throw new ForbiddenException(
                "You can only update your own rating",
            );
        }

        if (dto.score !== undefined) {
            rating.score = dto.score;
        }

        if (dto.comment !== undefined) {
            rating.comment = dto.comment;
        }

        return await this.ratingRepository.save(rating);
    }

    async deleteRating(ratingId: string, userId: string) {
        const rating = await this.ratingRepository.findOne({
            where: {
                id: ratingId,
            },
        });

        if (!rating) {
            throw new NotFoundException("Rating not found");
        }

        if (rating.rater_id !== userId) {
            throw new ForbiddenException(
                "You can only delete your own rating",
            );
        }

        await this.ratingRepository.remove(rating);

        return {
            message: "Rating deleted successfully",
        };
    }
}