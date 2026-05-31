import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
userId: string;

  @Column({ type: 'text', unique: true })
   userEmail: string;

  @Column({ type: 'text' })
   userPassword: string;

  @Column({ type: 'simple-array', default: 'customer' })
   userRoles: string[];

  @Column({ type: 'text', nullable: true })
  idDocumentUrl: string | null;
}
