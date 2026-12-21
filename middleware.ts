import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from './lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Paths requiring protection
  const isAdminPath = pathname.startsWith('/admin');
  const isVendorPath = pathname.startsWith('/vendor');
  const isStaffPath = pathname.startsWith('/staff');
  const isAdminApiPath = pathname.startsWith('/api/admin');
  const isVendorApiPath = pathname.startsWith('/api/vendor');
  const isStaffApiPath = pathname.startsWith('/api/staff');

  if (!isAdminPath && !isVendorPath && !isStaffPath && !isAdminApiPath && !isVendorApiPath && !isStaffApiPath) {
    return NextResponse.next();
  }

  // Extract JWT from cookie
  const token = request.cookies.get('token')?.value;

  if (!token) {
    // Redirect web requests
    if (isAdminPath) {
      return NextResponse.redirect(new URL('/auth/login?role=admin', request.url));
    }
    if (isVendorPath) {
      return NextResponse.redirect(new URL('/auth/login?role=vendor', request.url));
    }
    if (isStaffPath) {
      return NextResponse.redirect(new URL('/auth/login?role=staff', request.url));
    }
    // Return unauthorized for API calls
    if (isAdminApiPath || isVendorApiPath || isStaffApiPath) {
      return NextResponse.json(
        { success: false, message: 'Authentication required. Token is missing.' },
        { status: 401 }
      );
    }
  }

  // Verify JWT token
  const decoded = await verifyJWT(token || '');

  if (!decoded) {
    // Delete invalid token cookie and redirect/return error
    const response = isAdminApiPath || isVendorApiPath || isStaffApiPath
      ? NextResponse.json({ success: false, message: 'Invalid or expired session token.' }, { status: 401 })
      : NextResponse.redirect(new URL(`/auth/login?role=${isAdminPath ? 'admin' : isStaffPath ? 'staff' : 'vendor'}`, request.url));

    response.cookies.delete('token');
    return response;
  }

  // Check roles
  if (isAdminPath || isAdminApiPath) {
    if (decoded.role !== 'admin') {
      if (isAdminApiPath) {
        return NextResponse.json({ success: false, message: 'Forbidden. Admin access only.' }, { status: 403 });
      }
      return NextResponse.redirect(new URL('/auth/login?role=admin&error=forbidden', request.url));
    }
  }

  if (isVendorPath || isVendorApiPath) {
    if (decoded.role !== 'vendor') {
      if (isVendorApiPath) {
        return NextResponse.json({ success: false, message: 'Forbidden. Vendor access only.' }, { status: 403 });
      }
      return NextResponse.redirect(new URL('/auth/login?role=vendor&error=forbidden', request.url));
    }
  }

  if (isStaffPath || isStaffApiPath) {
    if (decoded.role !== 'staff') {
      if (isStaffApiPath) {
        return NextResponse.json({ success: false, message: 'Forbidden. Staff access only.' }, { status: 403 });
      }
      return NextResponse.redirect(new URL('/auth/login?role=staff&error=forbidden', request.url));
    }
  }

  // Add custom headers to pass user info downstream to API routes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', decoded.id);
  requestHeaders.set('x-user-email', decoded.email);
  requestHeaders.set('x-user-role', decoded.role);
  requestHeaders.set('x-user-name', decoded.name);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

// Config to specify matching paths
export const config = {
  matcher: [
    '/admin/:path*',
    '/vendor/:path*',
    '/staff/:path*',
    '/api/admin/:path*',
    '/api/vendor/:path*',
    '/api/staff/:path*',
  ],
};
