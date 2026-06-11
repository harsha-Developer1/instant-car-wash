"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(NotificationsService_1.name);
        this.firebaseAdmin = null;
        const credentialPath = process.env.FIREBASE_CREDENTIALS_PATH;
        if (credentialPath) {
            try {
                const admin = require('firebase-admin');
                admin.initializeApp({
                    credential: admin.credential.cert(credentialPath),
                });
                this.firebaseAdmin = admin;
                this.logger.log('🔥 [NotificationsService] Firebase Admin SDK initialized.');
            }
            catch (err) {
                this.logger.error('Failed to initialize Firebase Admin SDK, running in mock mode:', err.message);
            }
        }
        else {
            this.logger.log('🔔 [NotificationsService] Firebase Admin config missing. Pushes will be simulated in console & DB.');
        }
    }
    async sendNotification(userId, title, body) {
        this.logger.log(`📢 Sending Notification to User ${userId}: [${title}] ${body}`);
        try {
            await this.prisma.notification.create({
                data: {
                    userId,
                    title,
                    body,
                    isRead: false,
                },
            });
        }
        catch (err) {
            this.logger.error('Failed to save notification in database:', err.message);
        }
        if (this.firebaseAdmin) {
            try {
                const message = {
                    notification: {
                        title,
                        body,
                    },
                    topic: `user_${userId}`,
                };
                const response = await this.firebaseAdmin.messaging().send(message);
                this.logger.log(`Firebase push sent successfully: ${response}`);
            }
            catch (err) {
                this.logger.error(`Failed to send Firebase push: ${err.message}`);
            }
        }
    }
    async getNotifications(userId) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async markAsRead(id) {
        return this.prisma.notification.update({
            where: { id },
            data: { isRead: true },
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map