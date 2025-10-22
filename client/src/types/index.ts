export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
  capacity: number;
  registeredCount: number;
  price: number;
  organizer: {
    id: string;
    name: string;
  };
}

export interface Ticket {
  id: string;
  eventId: string;
  userId: string;
  qrCode: string;
  purchaseDate: string;
  event: Event;
}

export interface User {
  id: string;
  name: string;
  email: string;
  tickets: Ticket[];
}

export interface AuthResponse {
  token: string;
  user: User;
}