const { gql } = require('apollo-server-express');

module.exports = gql`
  scalar Date

  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
    createdAt: Date
    updatedAt: Date
  }

  type Event {
    id: ID!
    title: String!
    description: String
    location: String
    start: Date!
    end: Date
    capacity: Int
    organizer: User!
    attendeesCount: Int
    createdAt: Date
    updatedAt: Date
  }

  type Attendee {
    id: ID!
    event: Event!
    user: User
    name: String
    email: String
    qrCode: String
    checkedIn: Boolean
    createdAt: Date
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input CreateEventInput {
    title: String!
    description: String
    location: String
    start: Date!
    end: Date
    capacity: Int
  }

  input RegisterAttendeeInput {
    eventId: ID!
    name: String
    email: String
  }

  type Ticket {
    id: ID!
    event: Event!
    user: User!
    purchaseDate: Date!
    status: String!
    ticketNumber: String!
    createdAt: Date
    updatedAt: Date
  }

  type PurchaseResponse {
    ticket: Ticket!
    success: Boolean!
    message: String
  }

  type Query {
    me: User
    users: [User!]!
    events: [Event!]!
    event(id: ID!): Event
    attendees(eventId: ID!): [Attendee!]!
    myTickets: [Ticket!]!
    eventTickets(eventId: ID!): [Ticket!]!
  }

  type Mutation {
    signup(name: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    createEvent(input: CreateEventInput!): Event!
    registerForEvent(input: RegisterAttendeeInput!): Attendee!
    checkIn(attendeeId: ID!): Attendee!
    
    purchaseTicket(eventId: ID!): PurchaseResponse!
    cancelTicket(ticketId: ID!): PurchaseResponse!
  }
`;
