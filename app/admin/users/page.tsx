import React from 'react';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import AdminUsersClient from '@/components/shared/AdminUsersClient';

export const revalidate = 0;

export default async function AdminUsersPage() {
  await dbConnect();

  const users = await User.find({}).select('-passwordHash').sort({ role: 1, name: 1 });

  // Serialise database documents
  const serialisedUsers = JSON.parse(JSON.stringify(users));

  return (
    <AdminUsersClient users={serialisedUsers} />
  );
}

