const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Service = require('../models/Service');
const Offer = require('../models/Offer');
const Appointment = require('../models/Appointment');

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@salonpro.com',
    password: 'admin123',
    phone: '5550100001',
    role: 'admin'
  },
  {
    name: 'John Doe',
    email: 'john.doe@email.com',
    password: 'user123',
    phone: '5550100002',
    role: 'user'
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@email.com',
    password: 'user123',
    phone: '5550100003',
    role: 'user'
  },
  {
    name: 'Emily Johnson',
    email: 'emily.johnson@email.com',
    password: 'user123',
    phone: '5550100004',
    role: 'user'
  },
  {
    name: 'Michael Brown',
    email: 'michael.brown@email.com',
    password: 'user123',
    phone: '5550100005',
    role: 'user'
  }
];

const sampleServices = [
  {
    name: 'Classic Haircut',
    description: 'Professional haircut with wash and style. Perfect for maintaining your current look or trying something new.',
    category: 'hair',
    price: 45,
    duration: 60,
    demoUrl: 'https://images.unsplash.com/photo-1560066986-280a532ac540?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1560066986-280a532ac540?w=500',
      'https://images.unsplash.com/photo-1562322070-3c8a5c1c3a5c?w=500'
    ],
    popularity: 10
  },
  {
    name: 'Hair Coloring',
    description: 'Full hair coloring service including consultation, application, and styling. Choose from our wide range of colors.',
    category: 'hair',
    price: 120,
    duration: 120,
    demoUrl: 'https://images.unsplash.com/photo-1562357490-2e6a8a9b3d1c?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1562357490-2e6a8a9b3d1c?w=500'
    ],
    popularity: 8
  },
  {
    name: 'Hair Styling',
    description: 'Professional hair styling for special occasions or everyday looks. Includes blow-dry and finishing.',
    category: 'hair',
    price: 35,
    duration: 45,
    demoUrl: 'https://images.unsplash.com/photo-1560419015-6c8a834c9c9c?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1560419015-6c8a834c9c9c?w=500'
    ],
    popularity: 7
  },
  {
    name: 'Manicure',
    description: 'Classic manicure with nail shaping, cuticle care, and polish application.',
    category: 'nails',
    price: 30,
    duration: 45,
    demoUrl: 'https://images.unsplash.com/photo-1610990155907-8b877847e043?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1610990155907-8b877847e043?w=500'
    ],
    popularity: 9
  },
  {
    name: 'Pedicure',
    description: 'Luxurious pedicure including foot soak, exfoliation, nail care, and massage.',
    category: 'nails',
    price: 45,
    duration: 60,
    demoUrl: 'https://images.unsplash.com/photo-1596468138215-2f6a8db6512a?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1596468138215-2f6a8db6512a?w=500'
    ],
    popularity: 8
  },
  {
    name: 'Gel Nails',
    description: 'Long-lasting gel nail application with your choice of color and design.',
    category: 'nails',
    price: 55,
    duration: 90,
    demoUrl: 'https://images.unsplash.com/photo-1604654894614-e74c71e3c8e7?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1604654894614-e74c71e3c8e7?w=500'
    ],
    popularity: 6
  },
  {
    name: 'Facial Treatment',
    description: 'Rejuvenating facial treatment including cleansing, exfoliation, mask, and moisturizing.',
    category: 'skin',
    price: 80,
    duration: 75,
    demoUrl: 'https://images.unsplash.com/photo-1570172619644-dbf0403f3e1b?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1570172619644-dbf0403f3e1b?w=500'
    ],
    popularity: 7
  },
  {
    name: 'Deep Cleansing',
    description: 'Deep pore cleansing treatment to remove impurities and refresh your skin.',
    category: 'skin',
    price: 65,
    duration: 60,
    demoUrl: 'https://images.unsplash.com/photo-1620916566398-215f63f6b431?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1620916566398-215f63f6b431?w=500'
    ],
    popularity: 5
  },
  {
    name: 'Bridal Makeup',
    description: 'Professional bridal makeup application for your special day. Includes trial session.',
    category: 'makeup',
    price: 150,
    duration: 120,
    demoUrl: 'https://images.unsplash.com/photo-1596701812983-4886d4b4f5c2?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1596701812983-4886d4b4f5c2?w=500'
    ],
    popularity: 9
  },
  {
    name: 'Everyday Makeup',
    description: 'Natural makeup application perfect for work or casual occasions.',
    category: 'makeup',
    price: 55,
    duration: 45,
    demoUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500'
    ],
    popularity: 6
  },
  {
    name: 'Swedish Massage',
    description: 'Relaxing full-body Swedish massage to relieve tension and promote wellness.',
    category: 'spa',
    price: 90,
    duration: 90,
    demoUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500'
    ],
    popularity: 8
  },
  {
    name: 'Hot Stone Therapy',
    description: 'Therapeutic hot stone massage to melt away stress and muscle tension.',
    category: 'spa',
    price: 120,
    duration: 105,
    demoUrl: 'https://images.unsplash.com/photo-1595487969221-7d015a471c63?w=500',
    demoType: 'image',
    images: [
      'https://images.unsplash.com/photo-1595487969221-7d015a471c63?w=500'
    ],
    popularity: 7
  }
];

const sampleOffers = [
  {
    title: 'Monday Wellness Special',
    description: 'Start your week with 20% off all spa services',
    discountType: 'percentage',
    discountValue: 20,
    applicableDays: ['Monday'],
    applicableServices: [],
    isApplicableToAllServices: false,
    minAmount: 50,
    maxDiscount: 30,
    startDate: new Date(),
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
    bannerImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800'
  },
  {
    title: 'Weekend Hair Package',
    description: 'Get 25% off on all hair services on weekends',
    discountType: 'percentage',
    discountValue: 25,
    applicableDays: ['Saturday', 'Sunday'],
    applicableServices: [],
    isApplicableToAllServices: false,
    minAmount: 40,
    maxDiscount: null,
    startDate: new Date(),
    endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    bannerImage: 'https://images.unsplash.com/photo-1560066986-280a532ac540?w=800'
  },
  {
    title: 'First Time Customer Discount',
    description: '$15 off your first service with us',
    discountType: 'fixed',
    discountValue: 15,
    applicableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    applicableServices: [],
    isApplicableToAllServices: true,
    minAmount: 30,
    maxDiscount: null,
    startDate: new Date(),
    endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 180 days from now
    bannerImage: 'https://images.unsplash.com/photo-1570172619644-dbf0403f3e1b?w=800'
  },
  {
    title: 'Tuesday Beauty Day',
    description: '15% off all beauty and makeup services',
    discountType: 'percentage',
    discountValue: 15,
    applicableDays: ['Tuesday'],
    applicableServices: [],
    isApplicableToAllServices: false,
    minAmount: 40,
    maxDiscount: 25,
    startDate: new Date(),
    endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
    bannerImage: 'https://images.unsplash.com/photo-1596701812983-4886d4b4f5c2?w=800'
  },
  {
    title: 'Nail Art Thursday',
    description: '$10 off all nail services on Thursdays',
    discountType: 'fixed',
    discountValue: 10,
    applicableDays: ['Thursday'],
    applicableServices: [],
    isApplicableToAllServices: false,
    minAmount: 25,
    maxDiscount: null,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    bannerImage: 'https://images.unsplash.com/photo-1610990155907-8b877847e043?w=800'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/salon_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Service.deleteMany({});
    await Offer.deleteMany({});
    await Appointment.deleteMany({});

    // Create users
    console.log('Creating users...');
    const createdUsers = [];
    for (const user of sampleUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 12);
      const createdUser = await User.create({
        ...user,
        password: hashedPassword
      });
      createdUsers.push(createdUser);
    }
    console.log(`Created ${createdUsers.length} users`);

    // Create services
    console.log('Creating services...');
    const createdServices = [];
    for (const service of sampleServices) {
      const createdService = await Service.create(service);
      createdServices.push(createdService);
    }
    console.log(`Created ${createdServices.length} services`);

    // Create offers
    console.log('Creating offers...');
    const createdOffers = [];
    for (const offer of sampleOffers) {
      // Assign random services to offers that are not applicable to all services
      if (!offer.isApplicableToAllServices) {
        const randomServices = createdServices
          .filter(s => offer.applicableDays.length > 0) // Only include services that work with the days
          .sort(() => 0.5 - Math.random())
          .slice(0, Math.floor(Math.random() * 4) + 2); // 2-5 services
        
        offer.applicableServices = randomServices.map(s => s._id);
      }
      
      const createdOffer = await Offer.create(offer);
      createdOffers.push(createdOffer);
    }
    console.log(`Created ${createdOffers.length} offers`);

    // Create sample appointments
    console.log('Creating sample appointments...');
    const sampleAppointments = [];
    const statuses = ['booked', 'completed', 'cancelled'];
    const today = new Date();
    
    for (let i = 0; i < 15; i++) {
      const randomUser = createdUsers[Math.floor(Math.random() * (createdUsers.length - 1)) + 1]; // Skip admin
      const randomService = createdServices[Math.floor(Math.random() * createdServices.length)];
      const randomDate = new Date(today);
      randomDate.setDate(today.getDate() + Math.floor(Math.random() * 30) - 15); // +/- 15 days
      
      const startHour = 9 + Math.floor(Math.random() * 9); // 9 AM - 6 PM
      const startMinute = Math.random() > 0.5 ? '00' : '30';
      const startTime = `${startHour.toString().padStart(2, '0')}:${startMinute}`;
      
      const startDateTime = new Date(`2000-01-01T${startTime}:00`);
      const endDateTime = new Date(startDateTime.getTime() + randomService.duration * 60000);
      const endTime = endDateTime.toTimeString().slice(0, 5);
      
      const appointment = {
        user: randomUser._id,
        service: randomService._id,
        date: randomDate,
        startTime,
        endTime,
        totalPrice: randomService.price,
        discountApplied: 0,
        offerApplied: null,
        notes: Math.random() > 0.7 ? 'Special requests for this appointment' : '',
        status: randomDate < today ? 
          (Math.random() > 0.2 ? 'completed' : 'cancelled') : 
          (Math.random() > 0.3 ? 'booked' : 'cancelled')
      };
      
      sampleAppointments.push(appointment);
    }
    
    await Appointment.insertMany(sampleAppointments);
    console.log(`Created ${sampleAppointments.length} sample appointments`);

    console.log('\n=== Database Seeded Successfully ===');
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@salonpro.com / admin123');
    console.log('User: john.doe@email.com / user123');
    console.log('User: jane.smith@email.com / user123');
    console.log('\nServices Created:', createdServices.length);
    console.log('Offers Created:', createdOffers.length);
    console.log('Appointments Created:', sampleAppointments.length);
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Run the seed function
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
