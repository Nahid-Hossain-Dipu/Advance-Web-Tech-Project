import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from "typeorm";

export class CreateRatingsTable1795600000001
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "ratings",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            default: "uuid_generate_v4()",
          },
          {
            name: "trip_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "rater_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "ratee_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "score",
            type: "int",
            isNullable: false,
          },
          {
            name: "comment",
            type: "text",
            isNullable: true,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
        ],
        uniques: [
          {
            name: "UQ_rating_trip_rater_ratee",
            columnNames: ["trip_id", "rater_id", "ratee_id"],
          },
        ],
        foreignKeys: [
          {
            columnNames: ["trip_id"],
            referencedTableName: "trips",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
          {
            columnNames: ["rater_id"],
            referencedTableName: "users",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
          {
            columnNames: ["ratee_id"],
            referencedTableName: "users",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
        ],
        indices: [
          new TableIndex({
            name: "IDX_RATINGS_TRIP",
            columnNames: ["trip_id"],
          }),
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("ratings");
  }
}