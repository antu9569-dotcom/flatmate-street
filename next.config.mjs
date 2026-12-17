/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return process.env.NEXT_PUBLIC_WAITLIST_MODE === 'true'
      ? [{ source: '/join', destination: '/waitlist#wl-form', permanent: false }]
      : [];
  },
};
export default nextConfig;
