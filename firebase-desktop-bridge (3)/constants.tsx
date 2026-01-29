
import { FirebaseNode, FirebaseNodeType } from './types';

export const MOCK_STORAGE: FirebaseNode[] = [
  {
    id: 's1',
    name: 'assets',
    type: FirebaseNodeType.FOLDER,
    organizerWord: 'MEDIA_SYSTEM',
    status: 'synced',
    children: [
      { id: 's1-1', name: 'hero-banner.jpg', type: FirebaseNodeType.FILE, organizerWord: 'MEDIA_SYSTEM', size: '2.4 MB', updatedAt: '2023-10-24', status: 'synced', content: 'BINARY_IMAGE_DATA_STUB' },
      { id: 's1-2', name: 'logo-vector.svg', type: FirebaseNodeType.FILE, organizerWord: 'MEDIA_SYSTEM', size: '45 KB', updatedAt: '2023-10-25', status: 'pending', content: '<svg>...</svg>' },
    ]
  },
  {
    id: 's2',
    name: 'user-uploads',
    type: FirebaseNodeType.FOLDER,
    organizerWord: 'USER_CONTENT',
    status: 'synced',
    children: [
      { id: 's2-1', name: 'profile-pic-99.png', type: FirebaseNodeType.FILE, organizerWord: 'USER_CONTENT', size: '1.1 MB', updatedAt: '2023-10-26', status: 'synced' },
      { id: 's2-2', name: 'resume-draft.pdf', type: FirebaseNodeType.FILE, organizerWord: 'USER_CONTENT', size: '890 KB', updatedAt: '2023-10-27', status: 'error' },
    ]
  },
  { id: 's3', name: 'config.json', type: FirebaseNodeType.FILE, organizerWord: 'CORE_INFRA', size: '12 KB', updatedAt: '2023-10-28', status: 'synced', content: '{\n  "version": "1.0.0",\n  "env": "production"\n}' },
];

export const MOCK_FIRESTORE: FirebaseNode[] = [
  {
    id: 'f1',
    name: 'users',
    type: FirebaseNodeType.COLLECTION,
    organizerWord: 'IDENTITY_SYSTEM',
    status: 'synced',
    children: [
      { id: 'f1-1', name: 'user_001', type: FirebaseNodeType.DOCUMENT, organizerWord: 'IDENTITY_SYSTEM', status: 'synced', content: '{\n  "name": "John Doe",\n  "email": "john@example.com"\n}' },
      { id: 'f1-2', name: 'user_002', type: FirebaseNodeType.DOCUMENT, organizerWord: 'IDENTITY_SYSTEM', status: 'synced', content: '{\n  "name": "Jane Smith",\n  "email": "jane@example.com"\n}' },
    ]
  },
  {
    id: 'f2',
    name: 'orders',
    type: FirebaseNodeType.COLLECTION,
    organizerWord: 'COMMERCE_ENGINE',
    status: 'synced',
    children: [
      { id: 'f2-1', name: 'order_9982', type: FirebaseNodeType.DOCUMENT, organizerWord: 'COMMERCE_ENGINE', status: 'synced' },
      { id: 'f2-2', name: 'order_9983', type: FirebaseNodeType.DOCUMENT, organizerWord: 'COMMERCE_ENGINE', status: 'pending' },
    ]
  },
];
