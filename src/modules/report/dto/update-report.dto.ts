import { IsEnum } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { ReportStatus } from "../entities/report.entity";

export class UpdateReportDto {
    @ApiProperty({
        enum: ReportStatus,
        example: ReportStatus.REVIEWED,
        description: "Updated status of the report",
    })
    @IsEnum(ReportStatus)
    status!: ReportStatus;
}