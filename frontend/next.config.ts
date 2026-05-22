import type { NextConfig } from 'next';
import withBundleAnalyzerModule from '@next/bundle-analyzer';

const withBundleAnalyzer = withBundleAnalyzerModule({
    enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
    /* config options here */
};

export default withBundleAnalyzer(nextConfig);
