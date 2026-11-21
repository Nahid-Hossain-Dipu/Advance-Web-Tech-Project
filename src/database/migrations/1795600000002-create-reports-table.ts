import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from "typeorm";

export class CreateReportsTable1795600000002
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "reports",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            default: "uuid_generate_v4()",
          },
          {
            name: "reporter_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "reported_user_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "trip_id",
            type: "uuid",
            isNullable: true,
          },
          {
            name: "reason",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "status",
            type: "enum",
            enum: ["pending", "reviewed", "resolved"],
            default: "'pending'",
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
    );

    await queryRunner.createForeignKeys("reports", [
      new TableForeignKey({
        name: "FK_REPORTS_REPORTER",
        columnNames: ["reporter_id"],
        referencedTableName: "users",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      }),
      new TableForeignKey({
        name: "FK_REPORTS_REPORTED_USER",
        columnNames: ["reported_user_id"],
        referencedTableName: "users",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      }),
      new TableForeignKey({
        name: "FK_REPORTS_TRIP",
        columnNames: ["trip_id"],
        referencedTableName: "trips",
        referencedColumnNames: ["id"],
        onDelete: "SET NULL",
      }),
    ]);

    await queryRunner.createIndex(
      "reports",
      new TableIndex({
        name: "IDX_REPORTS_REPORTER",
        columnNames: ["reporter_id"],
      }),
    );

    await queryRunner.createIndex(
      "reports",
      new TableIndex({
        name: "IDX_REPORTS_REPORTED_USER",
        columnNames: ["reported_user_id"],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("reports");
  }
}