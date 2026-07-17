/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Don't let lint warnings block a hackathon deploy; types are still checked.
  eslint: { ignoreDuringBuilds: true },
  webpack: (config, { webpack }) => {
    // wagmi/walletconnect pull in optional deps we don't use.
    config.externals.push("pino-pretty", "lokijs", "encoding");
    // The Base/Coinbase connector (unused — we only use `injected`) drags in
    // optional x402 packages that aren't installed. Ignore that whole subtree.
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@base-org/account": false,
      // MetaMask SDK connector (unused) references a React-Native-only module.
      "@react-native-async-storage/async-storage": false,
    };
    config.plugins.push(
      new webpack.IgnorePlugin({ resourceRegExp: /^@x402\// })
    );
    return config;
  },
};

export default nextConfig;
