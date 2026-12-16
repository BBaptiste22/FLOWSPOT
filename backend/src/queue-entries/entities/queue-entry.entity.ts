
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Client } from '../../clients/entities/client.entity';
import { Queue } from '../../queues/entities/queue.entity';

export enum QueueEntryStatus {
  WAITING = 'En attente',
  IN_PROGRESS = 'En cours',
  COMPLETED = 'Terminé',
}

@Entity('queue_entries')
export class QueueEntry {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'integer' })
  ticketNumber!: number;

  @Column({
    type: 'enum',
    enum: QueueEntryStatus,
    default: QueueEntryStatus.WAITING,
  })
  status!: QueueEntryStatus;

  @CreateDateColumn()
  arrivalTime!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Client, (client) => client.queueEntries, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'clientId' })
  client!: Client;

  @ManyToOne(() => Queue, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'queueId' })
  queue!: Queue;
}
