import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private firebaseAdmin: any = null;

  constructor(private prisma: PrismaService) {
    const credentialPath = process.env.FIREBASE_CREDENTIALS_PATH;
    if (credentialPath) {
      try {
        // Dynamic require to prevent crash if firebase-admin is not installed/present
        const admin = require('firebase-admin');
        admin.initializeApp({
          credential: admin.credential.cert(credentialPath),
        });
        this.firebaseAdmin = admin;
        this.logger.log('🔥 [NotificationsService] Firebase Admin SDK initialized.');
      } catch (err) {
        this.logger.error('Failed to initialize Firebase Admin SDK, running in mock mode:', err.message);
      }
    } else {
      this.logger.log('🔔 [NotificationsService] Firebase Admin config missing. Pushes will be simulated in console & DB.');
    }
  }

  async sendNotification(userId: string, title: string, body: string) {
    this.logger.log(`📢 Sending Notification to User ${userId}: [${title}] ${body}`);

    // 1. Save in local database for in-app notification center
    try {
      await this.prisma.notification.create({
        data: {
          userId,
          title,
          body,
          isRead: false,
        },
      });
    } catch (err) {
      this.logger.error('Failed to save notification in database:', err.message);
    }

    // 2. Trigger push notification via Firebase if initialized
    if (this.firebaseAdmin) {
      try {
        // Fetch user token (mocked or retrieved from user record if present)
        // For demonstration, we assume user registration tokens would be cached/saved
        const message = {
          notification: {
            title,
            body,
          },
          topic: `user_${userId}`,
        };

        const response = await this.firebaseAdmin.messaging().send(message);
        this.logger.log(`Firebase push sent successfully: ${response}`);
      } catch (err) {
        this.logger.error(`Failed to send Firebase push: ${err.message}`);
      }
    }
  }

  async getNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }
}
