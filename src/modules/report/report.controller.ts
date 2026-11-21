import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UseGuards,
    Query,
    ParseIntPipe,
    DefaultValuePipe,
    ParseUUIDPipe,
} from "@nestjs/common";

import {
    ApiTags,
    ApiOperation,
    ApiBearerAuth,
    ApiResponse,
    ApiParam,
    ApiQuery,
    ApiBody,
} from "@nestjs/swagger";

import { AuthGuard } from "@nestjs/passport";
import { RolesGuard } from "../../common/guard/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";

import { ReportService } from "./report.service";
import { CreateReportDto } from "./dto/create-report.dto";
import { UpdateReportDto } from "./dto/update-report.dto";

@ApiTags("Report")
@ApiBearerAuth("bearer")
@Controller("reports")
@UseGuards(AuthGuard("jwt"))
export class ReportController {
    constructor(private readonly reportService: ReportService) {}

    // Create Report - Authenticated Users
    @Post()
    @ApiOperation({ summary: "Create a new report" })
    @ApiBody({ type: CreateReportDto })
    @ApiResponse({ status: 201, description: "Report created successfully." })
    @ApiResponse({ status: 401, description: "Unauthorized." })
    createReport(@Req() req: any, @Body() dto: CreateReportDto) {
        return this.reportService.createReport(req.user.id, dto);
    }

    // Get All Reports - Admin Only
    @Get()
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: "Get all reports (Admin only)" })
    @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiResponse({ status: 200, description: "Reports retrieved successfully." })
    @ApiResponse({ status: 403, description: "Admin role is required." })
    getAllReports(
        @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
    ) {
        return this.reportService.getAllReports(page, limit);
    }

    // Get Report By ID - Admin Only
    @Get(":id")
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: "Get report by ID (Admin only)" })
    @ApiParam({ name: "id", type: String })
    @ApiResponse({ status: 200, description: "Report retrieved successfully." })
    @ApiResponse({ status: 403, description: "Admin role is required." })
    @ApiResponse({ status: 404, description: "Report not found." })
    getReportById(@Param("id", ParseUUIDPipe) id: string) {
        return this.reportService.getReportById(id);
    }

    // Update Report - Admin Only
    @Patch(":id")
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: "Update report status (Admin only)" })
    @ApiParam({ name: "id", type: String })
    @ApiBody({ type: UpdateReportDto })
    @ApiResponse({ status: 200, description: "Report updated successfully." })
    @ApiResponse({ status: 403, description: "Admin role is required." })
    @ApiResponse({ status: 404, description: "Report not found." })
    updateReport(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() dto: UpdateReportDto,
    ) {
        return this.reportService.updateReport(id, dto);
    }

    // Delete Report - Admin Only
    @Delete(":id")
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: "Delete report (Admin only)" })
    @ApiParam({ name: "id", type: String })
    @ApiResponse({ status: 200, description: "Report deleted successfully." })
    @ApiResponse({ status: 403, description: "Admin role is required." })
    @ApiResponse({ status: 404, description: "Report not found." })
    deleteReport(@Param("id", ParseUUIDPipe) id: string) {
        return this.reportService.deleteReport(id);
    }
}