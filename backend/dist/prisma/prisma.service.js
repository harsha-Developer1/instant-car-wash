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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaService = class PrismaService extends client_1.PrismaClient {
    constructor() {
        super();
        this.isMock = false;
        this.mockDb = {
            user: [],
            vehicle: [],
            partnerProfile: [],
            booking: [],
            product: [
                {
                    id: 'p1',
                    name: 'Premium Car Wax',
                    description: 'High-gloss Carnauba wax for ultimate shine and protection',
                    price: 24.99,
                    imageUrl: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=300',
                    stock: 50,
                },
                {
                    id: 'p2',
                    name: 'Microfiber Towel Pack',
                    description: 'Ultra-soft, scratch-free detailing towels (Pack of 5)',
                    price: 12.50,
                    imageUrl: 'https://images.unsplash.com/photo-1528190336454-13cd56b45b5a?w=300',
                    stock: 120,
                },
                {
                    id: 'p3',
                    name: 'Interior Detailer Spray',
                    description: 'Cleans, conditions, and protects dashboard, leather, and trim',
                    price: 15.99,
                    imageUrl: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=300',
                    stock: 75,
                }
            ],
            order: [],
            orderItem: [],
            subscriptionBundle: [
                {
                    id: 'sub1',
                    name: 'Silver Wash Bundle',
                    description: '4 Exterior Washes per month, basic vacuuming included',
                    price: 49.99,
                    washesCount: 4,
                    validityDays: 30,
                },
                {
                    id: 'sub2',
                    name: 'Gold Wash Bundle',
                    description: '8 Washes (Interior + Exterior) per month, tire dress and wax',
                    price: 89.99,
                    washesCount: 8,
                    validityDays: 30,
                },
                {
                    id: 'sub3',
                    name: 'Platinum Unlimited Bundle',
                    description: 'Unlimited washes, full detailing, and priority booking',
                    price: 149.99,
                    washesCount: 999,
                    validityDays: 30,
                }
            ],
            userSubscription: [],
            notification: [],
        };
        const dbUrl = process.env.DATABASE_URL;
        if (!dbUrl || dbUrl.includes('placeholder') || dbUrl === '') {
            this.isMock = true;
            console.log('⚠️ [PrismaService] No DATABASE_URL found. Running in In-Memory MOCK Mode.');
            this.setupMockApi();
        }
        else {
            console.log('🔌 [PrismaService] Connecting to PostgreSQL database...');
        }
    }
    async onModuleInit() {
        if (!this.isMock) {
            try {
                await this.$connect();
                console.log('✅ [PrismaService] Database connected successfully.');
            }
            catch (err) {
                console.error('❌ [PrismaService] Failed to connect to PostgreSQL. Switching to MOCK Mode.', err);
                this.isMock = true;
                this.setupMockApi();
            }
        }
    }
    async onModuleDestroy() {
        if (!this.isMock) {
            await this.$disconnect();
        }
    }
    setupMockApi() {
        const createMockRepo = (table) => {
            return {
                findUnique: async (args) => {
                    const key = Object.keys(args.where)[0];
                    const val = args.where[key];
                    return this.mockDb[table].find((item) => item[key] === val) || null;
                },
                findFirst: async (args) => {
                    let list = [...this.mockDb[table]];
                    if (args.where) {
                        list = list.filter((item) => {
                            return Object.keys(args.where).every(k => item[k] === args.where[k]);
                        });
                    }
                    return list[0] || null;
                },
                findMany: async (args) => {
                    let list = [...this.mockDb[table]];
                    if (args && args.where) {
                        list = list.filter((item) => {
                            return Object.keys(args.where).every(k => {
                                if (typeof args.where[k] === 'object' && args.where[k] !== null) {
                                    if ('equals' in args.where[k])
                                        return item[k] === args.where[k].equals;
                                    return true;
                                }
                                return item[k] === args.where[k];
                            });
                        });
                    }
                    return list;
                },
                create: async (args) => {
                    const newItem = {
                        id: `${table.substring(0, 3)}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                        ...args.data,
                    };
                    this.mockDb[table].push(newItem);
                    return newItem;
                },
                update: async (args) => {
                    const key = Object.keys(args.where)[0];
                    const val = args.where[key];
                    const idx = this.mockDb[table].findIndex((item) => item[key] === val);
                    if (idx === -1)
                        throw new Error(`Record not found in mock table ${table}`);
                    this.mockDb[table][idx] = {
                        ...this.mockDb[table][idx],
                        ...args.data,
                        updatedAt: new Date(),
                    };
                    return this.mockDb[table][idx];
                },
                delete: async (args) => {
                    const key = Object.keys(args.where)[0];
                    const val = args.where[key];
                    const idx = this.mockDb[table].findIndex((item) => item[key] === val);
                    if (idx === -1)
                        throw new Error(`Record not found in mock table ${table}`);
                    const deleted = this.mockDb[table][idx];
                    this.mockDb[table].splice(idx, 1);
                    return deleted;
                },
            };
        };
        const models = [
            'user',
            'vehicle',
            'partnerProfile',
            'booking',
            'product',
            'order',
            'orderItem',
            'subscriptionBundle',
            'userSubscription',
            'notification',
        ];
        models.forEach(model => {
            this[model] = createMockRepo(model);
        });
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map