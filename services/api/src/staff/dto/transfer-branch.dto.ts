import { IsString } from 'class-validator';

export class TransferBranchDto {
  @IsString()
  branchId: string;

  @IsString()
  restaurantId: string;
}
