// "use client";

// import Link from "next/link";

// /** Defensive helpers */
// function toLowerSafe(v: unknown): string {
//   return typeof v === "string" ? v.toLowerCase() : "";
// }
// function normalizePerms(perms: unknown): string[] {
//   if (!Array.isArray(perms)) return [];
//   return perms
//     .map((p) => (typeof p === "string" ? p : ""))
//     .filter(Boolean)
//     .map((p) => p.toLowerCase());
// }
// function hasAny(userPerms: string[], requiredList: string[]): boolean {
//   // requiredList is already lowercased and sanitized by caller
//   return requiredList.some((need) => {
//     if (!need) return false;
//     const [needRes, ...rest] = need.split(".");
//     const needAct = rest.join(".") || "read";
//     return userPerms.some((g) => {
//       const [gRes, ...gRest] = g.split(".");
//       const gAct = gRest.join(".") || "read";
//       const resourceOk =
//         gRes === "*" || gRes === needRes || needRes.startsWith(gRes + ".");
//       const actionOk =
//         gAct === "*" ||
//         gAct === needAct ||
//         (gAct.endsWith(".*") &&
//           (needAct === gAct.slice(0, -2) ||
//             needAct.startsWith(gAct.slice(0, -2) + ".")));
//       return resourceOk && actionOk;
//     });
//   });
// }

// type Item = {
//   href: string;
//   label: string;
//   /** accept one code or an array of codes; tolerate bad inputs */
//   codeOrAnyOf: string | string[] | null | undefined;
// };

// export default function NavByPermission({
//   me,
//   items,
//   showDebug = false,
// }: {
//   me: { permissions?: unknown } | null | undefined;
//   items: Item[];
//   showDebug?: boolean;
// }) {
//   const perms = normalizePerms(me?.permissions);

//   const visible = items.filter((it) => {
//     const listRaw = Array.isArray(it.codeOrAnyOf)
//       ? it.codeOrAnyOf
//       : [it.codeOrAnyOf];
//     const list = listRaw.map((r) => toLowerSafe(r)).filter(Boolean);
//     if (list.length === 0) {
//       if (process.env.NODE_ENV !== "production") {
//         // eslint-disable-next-line no-console
//         console.warn("Nav item missing/invalid code:", it);
//       }
//       return false;
//     }
//     return hasAny(perms, list);
//   });

//   return (
//     <div className="space-y-1">
//       {visible.map((it) => (
//         <Link
//           key={it.href}
//           href={it.href}
//           className="block rounded px-3 py-2 hover:bg-gray-100 text-sm"
//         >
//           {it.label}
//         </Link>
//       ))}

//       {showDebug && (
//         <div className="mt-3 rounded border p-2 text-xs text-gray-600">
//           <div className="font-semibold mb-1">Debug: permissions</div>
//           <pre className="whitespace-pre-wrap break-words">
//             {JSON.stringify(perms, null, 2)}
//           </pre>
//           <div className="font-semibold mt-2 mb-1">
//             Debug: configured items
//           </div>
//           <pre className="whitespace-pre-wrap break-words">
//             {JSON.stringify(
//               items.map((v) => ({
//                 label: v.label,
//                 need: v.codeOrAnyOf,
//               })),
//               null,
//               2
//             )}
//           </pre>
//         </div>
//       )}
//     </div>
//   );
// }
