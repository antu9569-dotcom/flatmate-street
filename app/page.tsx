import Street from '@/components/Street';
import WaitlistPage from '@/components/WaitlistPage';

const WAITLIST_MODE = process.env.NEXT_PUBLIC_WAITLIST_MODE === 'true';

export default function Home() {
  if (WAITLIST_MODE) {
    return <WaitlistPage />;
  }
  return (
    <>
      <Street />
      <footer>
        <span className="px">gharwali</span>
        <span>A women-only flatmate finder for Indian cities. Matching opens area by area once enough women join.</span>
      </footer>
    </>
  );
}
