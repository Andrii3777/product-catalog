import { IsNotEmpty } from 'class-validator';
import { Product } from '../../product/entities/product.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('images')
export class Image {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'original_path', type: 'text' })
  @IsNotEmpty()
  originalPath: string;

  @Column({ name: 'preview_path', type: 'text', nullable: true })
  previewPath: string | null;

  @Column({ name: 'file_size', type: 'int', nullable: true })
  fileSize: number | null;
}
