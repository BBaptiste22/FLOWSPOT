
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { QueueInterface } from '../types/queue.types.interface';
import { QueueEntry } from '../../queue-entries/entities/queue-entry.entity';

@Entity('queues')
export class Queue implements QueueInterface {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  establishmentName!: string | null;

  @Column({ type: 'boolean', default: true })
  isOpen!: boolean;

  @OneToMany(() => QueueEntry, (entry) => entry.queue)
  entries!: QueueEntry[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
