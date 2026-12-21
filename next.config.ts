import type { NextConfig } from "next";

type FilenameParam =
  | string
  | ((pathData: { chunk?: { name?: string | null } }) => string)
  | undefined;

function wrapFilename(original: FilenameParam): FilenameParam {
  if (!original) return original;
  return (pathData: { chunk?: { name?: string | null } }) => {
    const resolved =
      typeof original === "function" ? original(pathData) : original;

    // Strip square brackets from dynamic route chunk names (e.g. [slug] -> _slug_)
    // so Plesk/ModSecurity WAF does not block chunk requests with 403 Forbidden.
    const chunkName = pathData?.chunk?.name;
    if (!chunkName || !/[\[\]]/.test(chunkName)) {
      return resolved;
    }

    const safeName = chunkName.replace(/\[([^\]]+)\]/g, "_$1_");
    if (resolved.includes("[name]")) {
      return resolved.replace("[name]", safeName);
    }
    return resolved.split(chunkName).join(safeName);
  };
}

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer && config.output) {
      config.output.filename = wrapFilename(
        config.output.filename as FilenameParam
      );
      config.output.chunkFilename = wrapFilename(
        config.output.chunkFilename as FilenameParam
      );
    }
    return config;
  },
};

export default nextConfig;
