
import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Report, ReportStatus } from "./entities/report.entity";
import { CreateReportDto } from "./dto/create-report.dto";
import { UpdateReportDto } from "./dto/update-report.dto";

import { User } from "../user/entities/user.entity";
import { Trip } from "../trip/entities/trip.entity";
import { Booking } from "../booking/entities/booking.entity";
import { BookingStatus } from "../booking/enums/booking-status.enum";

@Injectable()
export class ReportService {
    constructor(
        @InjectRepository(Report)
        private readonly reportRepository: Repository<Report>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Trip)
        private readonly tripRepository: Repository<Trip>,

        @InjectRepository(Booking)
        private readonly bookingRepository: Repository<Booking>,
    ) {}

    // Create Report
    async createReport(reporterId: string, dto: CreateReportDto) {

        if (reporterId === dto.reported_user_id) {
            throw new ForbiddenException("You cannot report yourself");
        }

        const reporter = await this.userRepository.findOne({
            where: { id: reporterId },
        });

        if (!reporter) {
            throw new NotFoundException("Reporter not found");
        }

        const reportedUser = await this.userRepository.findOne({
            where: { id: dto.reported_user_id },
        });

        if (!reportedUser) {
            throw new NotFoundException("Reported user not found");
        }

        if (dto.trip_id) {
            const trip = await this.tripRepository.findOne({
                where: { id: dto.trip_id },
            });

            if (!trip) {
                throw new NotFoundException("Trip not found");
            }

            const reporterIsDriver = trip.driver_id === reporterId;
            const reportedIsDriver = trip.driver_id === dto.reported_user_id;

            const reporterBooking = await this.bookingRepository.findOne({
                where: {
                    tripId: dto.trip_id,
                    passenger: { id: reporterId },
                    status: BookingStatus.ACCEPTED,
                },
            });

            const reportedBooking = await this.bookingRepository.findOne({
                where: {
                    tripId: dto.trip_id,
                    passenger: { id: dto.reported_user_id },
                    status: BookingStatus.ACCEPTED,
                },
            });

            const reporterIsPassenger = !!reporterBooking;
            const reportedIsPassenger = !!reportedBooking;

            if (!reporterIsDriver && !reporterIsPassenger) {
                throw new ForbiddenException(
                    "You are not a participant of this trip",
                );
            }

            if (!reportedIsDriver && !reportedIsPassenger) {
                throw new BadRequestException(
                    "Reported user is not a participant of this trip",
                );
            }
        }

        const report = this.reportRepository.create({
            ...dto,
            reporter_id: reporterId,
            status: ReportStatus.PENDING,
        });

        return await this.reportRepository.save(report);
    }

    // Get All Reports
    async getAllReports(page: number = 1, limit: number = 10) {

        page = Math.max(1, page);
        limit = Math.max(1, Math.min(100, limit));

        const [reports, total] = await this.reportRepository.findAndCount({
            order: {
                created_at: "DESC",
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: reports,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    // Get Report By ID
    async getReportById(reportId: string) {

        const report = await this.reportRepository.findOne({
            where: { id: reportId },
        });

        if (!report) {
            throw new NotFoundException("Report not found");
        }

        return report;
    }

    // Update Report
    async updateReport(reportId: string, dto: UpdateReportDto) {

        const report = await this.reportRepository.findOne({
            where: { id: reportId },
        });

        if (!report) {
            throw new NotFoundException("Report not found");
        }

        report.status = dto.status;

        return await this.reportRepository.save(report);
    }

    // Delete Report
    async deleteReport(reportId: string) {

        const report = await this.reportRepository.findOne({
            where: { id: reportId },
        });

        if (!report) {
            throw new NotFoundException("Report not found");
        }

        await this.reportRepository.remove(report);

        return {
            message: "Report deleted successfully",
        };
    }
}
