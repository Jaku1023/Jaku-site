import { $ as REROUTABLE_STATUS_CODES, B as getDefaultStatusCode, Bt as MiddlewareNotAResponse, Ct as normalizeCspResourceEntry, Dt as CacheNotEnabled, E as SlotString, Et as AstroResponseHeadersReassigned, G as isRoute500, Gt as NoManifestAvailable, H as routeHasHtmlExtension, I as createAsyncManifestMemo, J as normalizeThePath, Jt as ReservedSlotName, K as getErrorRoutePath, Kt as PrerenderClientAddressNotAvailable, L as createManifestMemo, Lt as LocalsNotAnObject, Mt as ForbiddenRewrite, O as renderSlotToString, Ot as ClientAddressNotAvailable, P as isRenderInstruction, Q as REDIRECT_STATUS_CODES, R as getCustom404Route, Rt as LocalsReassigned, S as renderJSX, St as generateCspDigest, Tt as ActionsReturnedInvalidDataError, U as isRoute3xx, V as isFallbackRouteMatch, W as isRoute404, X as ASTRO_ERROR_HEADER, Xt as StaticClientAddressNotAvailable, Y as pathHasLocale, Yt as ResponseSentError, Z as ASTRO_GENERATOR, _ as SERVER_ISLAND_COMPONENT, _t as removeTrailingForwardSlash, a as getRouteGenerator, at as shouldAppendForwardSlash, b as renderEndpoint, bt as resolvePortableKey, c as getOriginPathname, ct as collapseDuplicateSlashes, d as getLogger, dt as isInternalPath, en as AstroError, et as STATUS_CODE_PAGES, f as getResolvedLogger, g as DEFAULT_404_ROUTE, h as astroToRuntimeLogger, ht as removeLeadingForwardSlash, i as getRouteCache, it as responseSentSymbol$1, k as isRenderTemplateResult, l as setOriginPathname, lt as collapseDuplicateTrailingSlashes, m as AstroIntegrationLogger, mt as prependForwardSlash, n as getParams, nt as fetchStateSymbol, o as getEnvironment, ot as defineMiddleware, pt as joinPaths, q as normalizeTheLocale, r as getProps, rt as originPathnameSymbol, s as copyRequest, st as appendForwardSlash, t as sequence, tn as isAstroError, tt as clientAddressSymbol, u as validateAndDecodePathname, ut as hasFileExtension, v as BodySizeLimitError, vt as slash, w as chunkToString, wt as ActionNotFoundError, x as renderPage, xt as decodeKey, y as readBodyWithLimit, yt as stripRequestBase, z as getCustom500Route, zt as MiddlewareNoDataOrNextCalled } from "./chunks/sequence_CZ9ZNu9Y.mjs";
import React, { createElement, memo } from "react";
import ReactDOM from "react-dom/server";
import picomatch from "picomatch";
import { parse, stringify } from "devalue";
import colors from "piccolore";
import { parseCookie, stringifySetCookie } from "cookie";
import { n as matchOrigin } from "./chunks/remote_frY4-rDZ.mjs";
import { escape } from "html-escaper";
// node_modules/@astrojs/vercel/dist/serverless/constants.js
/**
* The edge function calls the node server at /_render,
* with the original path as the value of this header.
*/
var ASTRO_PATH_HEADER = "x-astro-path";
var ASTRO_PATH_PARAM = "x_astro_path";
/**
* ISR functions receive the target path through the `x_astro_path` query
* parameter instead of a header. Because that parameter travels on the URL, it
* is accompanied by this token so the entrypoint can confirm the path override
* came from Astro's own build-time route rewrite rather than from an arbitrary
* caller. The value is the per-build `middlewareSecret`.
*/
var ASTRO_PATH_TOKEN_PARAM = "x_astro_path_token";
/**
* The edge function calls the node server at /_render,
* with the locals serialized into this header.
*/
var ASTRO_LOCALS_HEADER = "x-astro-locals";
var ASTRO_MIDDLEWARE_SECRET_HEADER = "x-astro-middleware-secret";
// \0virtual:astro-vercel:config
var middlewareSecret = "fd9b5cf3-1719-455a-a13e-2e9fc517d996";
// node_modules/astro/dist/core/middleware/noop-middleware.js
var NOOP_MIDDLEWARE_FN = async (_ctx, next) => {
	return await next();
};
// node_modules/astro/dist/core/app/manifest.js
/**
* Wraps `entryModules` so a lookup by an absolute specifier from an older integration falls back
* to the root-relative key. See {@link resolvePortableKey}.
*
* TODO(v8): remove this compatibility wrapper alongside `resolvePortableKey`.
*/
function createPortableEntryModules(entryModules) {
	return new Proxy(entryModules, {
		get(target, property, receiver) {
			if (typeof property === "string" && !Reflect.has(target, property)) {
				const found = resolvePortableKey((key) => Reflect.has(target, key), property);
				if (found !== void 0) return Reflect.get(target, found, receiver);
			}
			return Reflect.get(target, property, receiver);
		},
		has(target, property) {
			if (typeof property === "string" && !Reflect.has(target, property)) return resolvePortableKey((key) => Reflect.has(target, key), property) !== void 0;
			return Reflect.has(target, property);
		}
	});
}
/**
* A `Map` whose lookups fall back to the root-relative key when queried with an absolute
* specifier from an older integration. See {@link resolvePortableKey}.
*
* TODO(v8): remove this compatibility class alongside `resolvePortableKey`.
*/
var PortableKeyedMap = class extends Map {
	#aliases = /* @__PURE__ */ new Map();
	#resolve(key) {
		if (this.#aliases.has(key)) return this.#aliases.get(key);
		const found = resolvePortableKey((candidate) => super.has(candidate), key);
		this.#aliases.set(key, found);
		return found;
	}
	get(key) {
		const direct = super.get(key);
		if (direct !== void 0 || typeof key !== "string") return direct;
		const found = this.#resolve(key);
		return found === void 0 ? void 0 : super.get(found);
	}
	has(key) {
		if (typeof key !== "string") return super.has(key);
		return super.has(key) || this.#resolve(key) !== void 0;
	}
	set(key, value) {
		if (#aliases in this) this.#aliases.clear();
		return super.set(key, value);
	}
	delete(key) {
		this.#aliases.clear();
		return super.delete(key);
	}
	clear() {
		this.#aliases.clear();
		super.clear();
	}
};
/**
* Returns the directory that contains the server entry, or `undefined` when the entry URL
* cannot act as a base. Opaque URLs such as `blob:` or `data:` parse successfully but throw
* when a relative URL resolves against them, which happens on runtimes like workerd.
*/
function getServerBaseUrl(serverEntryUrl) {
	if (!serverEntryUrl) return void 0;
	try {
		return new URL("./", serverEntryUrl);
	} catch {
		return;
	}
}
/** Parses an absolute URL string, returning `undefined` when it is missing or not absolute. */
function parseAbsoluteDir(href) {
	if (!href || !URL.canParse(href)) return void 0;
	return new URL(href);
}
/**
* When `serverEntryUrl` is provided, relative directory paths in the manifest resolve
* against it so the build output can run from any location. When the entry URL cannot act
* as a base, the build-time absolute server directory recorded in the manifest serves as a
* fallback so the resolved directories keep their configured values on runtimes such as
* workerd.
*/
function deserializeManifest(serializedManifest, routesList, serverEntryUrl) {
	const serverBaseUrl = getServerBaseUrl(serverEntryUrl) ?? parseAbsoluteDir(serializedManifest.absoluteServerDir);
	const resolveDir = (relativePath) => {
		if (serverBaseUrl) return new URL(relativePath, serverBaseUrl);
		if (URL.canParse(relativePath)) return new URL(relativePath);
		return new URL("file:///");
	};
	const routes = [];
	if (serializedManifest.routes) for (const serializedRoute of serializedManifest.routes) routes.push({
		...serializedRoute,
		routeData: deserializeRouteData(serializedRoute.routeData)
	});
	if (routesList) for (const route of routesList?.routes) routes.push({
		file: "",
		links: [],
		scripts: [],
		styles: [],
		routeData: route
	});
	const assets = new Set(serializedManifest.assets);
	const entryModules = createPortableEntryModules(serializedManifest.entryModules);
	const componentMetadata = new PortableKeyedMap(serializedManifest.componentMetadata);
	const inlinedScripts = new PortableKeyedMap(serializedManifest.inlinedScripts);
	const clientDirectives = new Map(serializedManifest.clientDirectives);
	const key = decodeKey(serializedManifest.key);
	return {
		middleware() {
			return { onRequest: NOOP_MIDDLEWARE_FN };
		},
		...serializedManifest,
		rootDir: resolveDir(serializedManifest.rootDir),
		srcDir: resolveDir(serializedManifest.srcDir),
		publicDir: resolveDir(serializedManifest.publicDir),
		outDir: resolveDir(serializedManifest.outDir),
		cacheDir: resolveDir(serializedManifest.cacheDir),
		buildClientDir: resolveDir(serializedManifest.buildClientDir),
		buildServerDir: resolveDir(serializedManifest.buildServerDir),
		assets,
		entryModules,
		componentMetadata,
		inlinedScripts,
		clientDirectives,
		routes,
		key
	};
}
function deserializeRouteData(rawRouteData) {
	return {
		route: rawRouteData.route,
		type: rawRouteData.type,
		pattern: new RegExp(rawRouteData.pattern),
		params: rawRouteData.params,
		component: rawRouteData.component,
		pathname: rawRouteData.pathname || void 0,
		segments: rawRouteData.segments,
		prerender: rawRouteData.prerender,
		redirect: rawRouteData.redirect,
		redirectRoute: rawRouteData.redirectRoute ? deserializeRouteData(rawRouteData.redirectRoute) : void 0,
		fallbackRoutes: rawRouteData.fallbackRoutes.map((fallback) => {
			return deserializeRouteData(fallback);
		}),
		isIndex: rawRouteData.isIndex,
		origin: rawRouteData.origin,
		distURL: rawRouteData.distURL
	};
}
function deserializeRouteInfo(rawRouteInfo) {
	return {
		styles: rawRouteInfo.styles,
		file: rawRouteInfo.file,
		links: rawRouteInfo.links,
		scripts: rawRouteInfo.scripts,
		routeData: deserializeRouteData(rawRouteInfo.routeData)
	};
}
// node_modules/@astrojs/react-renderer/dist/context.js
var contexts = /* @__PURE__ */ new WeakMap();
var ID_PREFIX = "r";
function getContext(rendererContextResult) {
	if (contexts.has(rendererContextResult)) return contexts.get(rendererContextResult);
	const ctx = {
		currentIndex: 0,
		get id() {
			return ID_PREFIX + this.currentIndex.toString();
		}
	};
	contexts.set(rendererContextResult, ctx);
	return ctx;
}
function incrementId(rendererContextResult) {
	const ctx = getContext(rendererContextResult);
	const id = ctx.id;
	ctx.currentIndex++;
	return id;
}
var componentCounts = /* @__PURE__ */ new WeakMap();
/**
* Returns how many earlier `renderToStaticMarkup()` calls for this page rendered `Component`:
* 0 for the first call, 1 for the second, and so on.
*/
function incrementComponentIndex(rendererContextResult, Component) {
	let counts = componentCounts.get(rendererContextResult);
	if (!counts) {
		counts = /* @__PURE__ */ new Map();
		componentCounts.set(rendererContextResult, counts);
	}
	const index = counts.get(Component) ?? 0;
	counts.set(Component, index + 1);
	return index;
}
// node_modules/@astrojs/react-renderer/dist/static-html.js
/**
* Astro passes `children` as a string of HTML, so we need
* a wrapper `div` to render that content as VNodes.
*
* As a bonus, we can signal to React that this subtree is
* entirely static and will never change via `shouldComponentUpdate`.
*/
var StaticHtml = ({ value, name, hydrate = true }) => {
	if (value == null || value.trim() === "") return null;
	return createElement(hydrate ? "astro-slot" : "astro-static-slot", {
		name,
		suppressHydrationWarning: true,
		dangerouslySetInnerHTML: { __html: value }
	});
};
/**
* React.memo is the modern functional equivalent of shouldComponentUpdate.
*
* By returning `true` in the comparison function (the second argument),
* we tell React that the props are "equal" and it should skip re-rendering,
* effectively making this subtree static.
*/
var static_html_default = memo(StaticHtml, () => true);
// node_modules/@astrojs/internal-helpers/dist/create-filter.js
function ensureArray(thing) {
	if (Array.isArray(thing)) return thing;
	if (thing == null) return [];
	return [thing];
}
function toMatcher(pattern) {
	if (pattern instanceof RegExp) return pattern;
	const normalized = slash(pattern);
	const fn = picomatch(normalized, { dot: true });
	return { test: (what) => fn(what) };
}
function createFilter(include, exclude) {
	const includeMatchers = ensureArray(include).map(toMatcher);
	const excludeMatchers = ensureArray(exclude).map(toMatcher);
	if (!includeMatchers.length && !excludeMatchers.length) return (id) => typeof id === "string" && !id.includes("\0");
	return function(id) {
		if (typeof id !== "string") return false;
		if (id.includes("\0")) return false;
		const pathId = slash(id);
		for (const matcher of excludeMatchers) {
			if (matcher instanceof RegExp) matcher.lastIndex = 0;
			if (matcher.test(pathId)) return false;
		}
		for (const matcher of includeMatchers) {
			if (matcher instanceof RegExp) matcher.lastIndex = 0;
			if (matcher.test(pathId)) return true;
		}
		return !includeMatchers.length;
	};
}
// node_modules/@astrojs/react-renderer/dist/server.js
var slotName = (str) => str.trim().replace(/[-_]([a-z])/g, (_, w) => w.toUpperCase());
var reactTypeof = Symbol.for("react.element");
var reactTransitionalTypeof = Symbol.for("react.transitional.element");
var filters = /* @__PURE__ */ new WeakMap();
function getFilter(opts) {
	if (!opts) return null;
	let filter = filters.get(opts);
	if (filter === void 0) {
		filter = opts.include || opts.exclude ? createFilter(opts.include, opts.exclude) : null;
		filters.set(opts, filter);
	}
	return filter;
}
async function check(Component, props, children, metadata) {
	if (typeof Component === "object") return Component["$$typeof"]?.toString().slice(7).startsWith("react") ?? false;
	if (typeof Component !== "function") return false;
	if (Component.name === "QwikComponent") return false;
	if (typeof Component === "function" && Component["$$typeof"] === Symbol.for("react.forward_ref")) return false;
	if (Component.prototype != null && typeof Component.prototype.render === "function") return React.Component.isPrototypeOf(Component) || React.PureComponent.isPrototypeOf(Component);
	const filter = getFilter(this?.options);
	if (filter && metadata?.componentUrl && !filter(metadata.componentUrl)) return false;
	let isReactComponent = false;
	function Tester(...args) {
		try {
			const vnode = Component(...args);
			if (vnode && (vnode["$$typeof"] === reactTypeof || vnode["$$typeof"] === reactTransitionalTypeof)) isReactComponent = true;
		} catch {}
		return React.createElement("div");
	}
	await renderToStaticMarkup.call(this, Tester, props, children);
	return isReactComponent;
}
async function getNodeWritable() {
	let { Writable } = await import(
		/* @vite-ignore */
		"node:stream"
);
	return Writable;
}
function needsHydration(metadata) {
	return metadata?.astroStaticSlot ? !!metadata.hydrate : true;
}
async function renderToStaticMarkup(Component, props, { default: children, ...slotted }, metadata) {
	let prefix;
	let componentIndex = 0;
	if (this && this.result) {
		prefix = incrementId(this.result);
		componentIndex = incrementComponentIndex(this.result, Component);
	}
	const attrs = { prefix };
	const opts = this?.options ?? {};
	delete props["class"];
	const slots = {};
	for (const [key, value] of Object.entries(slotted)) {
		const name = slotName(key);
		slots[name] = React.createElement(static_html_default, {
			hydrate: needsHydration(metadata),
			value,
			name
		});
	}
	const newProps = {
		...props,
		...slots
	};
	const newChildren = children ?? props.children;
	if (children && opts.experimentalReactChildren) {
		attrs["data-react-children"] = true;
		newProps.children = (await import("./chunks/vnode-children_Cim6lWD7.mjs").then((mod) => mod.default))(children);
	} else if (newChildren != null) newProps.children = React.createElement(static_html_default, {
		hydrate: needsHydration(metadata),
		value: newChildren
	});
	const formState = this ? await getFormState(this) : void 0;
	if (formState) {
		attrs["data-action-result"] = JSON.stringify(formState[0]);
		attrs["data-action-key"] = formState[1];
		attrs["data-action-name"] = formState[2];
	}
	if (componentIndex > 0 && newProps.key === void 0) newProps.key = `astro-island-${componentIndex}`;
	const vnode = React.createElement(Component, newProps);
	const renderOptions = {
		identifierPrefix: prefix,
		formState,
		progressiveChunkSize: Number.POSITIVE_INFINITY
	};
	let html;
	if (opts.experimentalDisableStreaming) html = ReactDOM.renderToString(vnode, renderOptions);
	else if ("renderToReadableStream" in ReactDOM) html = await renderToReadableStreamAsync(vnode, renderOptions);
	else html = await renderToPipeableStreamAsync(vnode, renderOptions);
	return {
		html,
		attrs
	};
}
async function getFormState({ result }) {
	const { request, actionResult } = result;
	if (!actionResult || !request) return void 0;
	if (!isFormRequest(request.headers.get("content-type"))) return void 0;
	const { searchParams } = new URL(request.url);
	/**
	* The key generated by React to identify each `useActionState()` call.
	* @example "k511f74df5a35d32e7cf266450d85cb6c"
	*/
	const actionKey = (await request.clone().formData()).get("$ACTION_KEY")?.toString();
	/**
	* The action name returned by an action's `toString()` property.
	* This matches the endpoint path.
	* @example "/_actions/blog.like"
	*/
	const actionName = searchParams.get("_action");
	if (!actionKey || !actionName) return void 0;
	return [
		actionResult,
		actionKey,
		actionName
	];
}
async function renderToPipeableStreamAsync(vnode, options) {
	const Writable = await getNodeWritable();
	let html = "";
	return new Promise((resolve, reject) => {
		let error = void 0;
		let stream = ReactDOM.renderToPipeableStream(vnode, {
			...options,
			onError(err) {
				error = err;
				reject(error);
			},
			onAllReady() {
				stream.pipe(new Writable({
					write(chunk, _encoding, callback) {
						html += chunk.toString("utf-8");
						callback();
					},
					destroy() {
						resolve(html);
					}
				}));
			}
		});
	});
}
/**
* Use a while loop instead of "for await" due to cloudflare and Vercel Edge issues
* See https://github.com/facebook/react/issues/24169
*/
async function readResult(stream) {
	const reader = stream.getReader();
	let result = "";
	const decoder = new TextDecoder("utf-8");
	while (true) {
		const { done, value } = await reader.read();
		if (done) {
			if (value) result += decoder.decode(value);
			else decoder.decode(/* @__PURE__ */ new Uint8Array());
			return result;
		}
		result += decoder.decode(value, { stream: true });
	}
}
async function renderToReadableStreamAsync(vnode, options) {
	const stream = await ReactDOM.renderToReadableStream(vnode, options);
	await stream.allReady;
	return await readResult(stream);
}
var formContentTypes$1 = ["application/x-www-form-urlencoded", "multipart/form-data"];
function isFormRequest(contentType) {
	const type = contentType?.split(";")[0].toLowerCase();
	return formContentTypes$1.some((t) => type === t);
}
var renderer = {
	name: "@astrojs/react",
	check,
	renderToStaticMarkup,
	supportsAstroStaticSlot: true
};
// \0virtual:astro:renderers
var renderers = [Object.assign(Object.assign({
	"name": "@astrojs/react",
	"clientEntrypoint": "@astrojs/react/client.js",
	"serverEntrypoint": "@astrojs/react/server.js"
}, { options: {
	include: void 0,
	exclude: void 0,
	experimentalReactChildren: false,
	experimentalDisableStreaming: false
} }), { ssr: renderer })];
[
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"type": "page",
			"component": "_server-islands.astro",
			"params": ["name"],
			"segments": [[{
				"content": "_server-islands",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "name",
				"dynamic": true,
				"spread": false
			}]],
			"pattern": "^\\/_server-islands\\/([^/]+?)\\/?$",
			"prerender": false,
			"isIndex": false,
			"fallbackRoutes": [],
			"route": "/_server-islands/[name]",
			"origin": "internal",
			"distURL": [],
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/_image",
			"component": "node_modules/astro/dist/assets/endpoint/generic.js",
			"params": [],
			"pathname": "/_image",
			"pattern": "^\\/_image\\/?$",
			"segments": [[{
				"content": "_image",
				"dynamic": false,
				"spread": false
			}]],
			"type": "endpoint",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"isIndex": false,
			"origin": "internal",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/api/recaptcha/verify",
			"isIndex": false,
			"type": "endpoint",
			"pattern": "^\\/api\\/recaptcha\\/verify\\/?$",
			"segments": [
				[{
					"content": "api",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "recaptcha",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "verify",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/api/recaptcha/verify.js",
			"pathname": "/api/recaptcha/verify",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/farce/episode-1",
			"isIndex": false,
			"type": "page",
			"pattern": "^\\/farce\\/episode-1\\/?$",
			"segments": [[{
				"content": "farce",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "episode-1",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/farce/episode-1.astro",
			"pathname": "/farce/episode-1",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/farce/episode-2",
			"isIndex": false,
			"type": "page",
			"pattern": "^\\/farce\\/episode-2\\/?$",
			"segments": [[{
				"content": "farce",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "episode-2",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/farce/episode-2.astro",
			"pathname": "/farce/episode-2",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/farce/episode-3",
			"isIndex": false,
			"type": "page",
			"pattern": "^\\/farce\\/episode-3\\/?$",
			"segments": [[{
				"content": "farce",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "episode-3",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/farce/episode-3.astro",
			"pathname": "/farce/episode-3",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/farce/episode-4",
			"isIndex": false,
			"type": "page",
			"pattern": "^\\/farce\\/episode-4\\/?$",
			"segments": [[{
				"content": "farce",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "episode-4",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/farce/episode-4.astro",
			"pathname": "/farce/episode-4",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/code-editor",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/code-editor\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "code-editor",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/code-editor/index.astro",
			"pathname": "/playground/tools/code-editor",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/color-picker",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/color-picker\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "color-picker",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/color-picker/index.astro",
			"pathname": "/playground/tools/color-picker",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/image-compressor",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/image-compressor\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "image-compressor",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/image-compressor/index.astro",
			"pathname": "/playground/tools/image-compressor",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/memo",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/memo\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "memo",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/memo/index.astro",
			"pathname": "/playground/tools/memo",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/password",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/password\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "password",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/password/index.astro",
			"pathname": "/playground/tools/password",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/pdf-toolkit",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/pdf-toolkit\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "pdf-toolkit",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/pdf-toolkit/index.astro",
			"pathname": "/playground/tools/pdf-toolkit",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/regex-tester",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/regex-tester\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "regex-tester",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/regex-tester/index.astro",
			"pathname": "/playground/tools/regex-tester",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools/study",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/study\\/?$",
			"segments": [
				[{
					"content": "playground",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "tools",
					"dynamic": false,
					"spread": false
				}],
				[{
					"content": "study",
					"dynamic": false,
					"spread": false
				}]
			],
			"params": [],
			"component": "src/pages/playground/tools/study/index.astro",
			"pathname": "/playground/tools/study",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground/tools",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/tools\\/?$",
			"segments": [[{
				"content": "playground",
				"dynamic": false,
				"spread": false
			}], [{
				"content": "tools",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/playground/tools/index.astro",
			"pathname": "/playground/tools",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	},
	{
		"file": "",
		"links": [],
		"scripts": [],
		"styles": [],
		"routeData": {
			"route": "/playground",
			"isIndex": true,
			"type": "page",
			"pattern": "^\\/playground\\/?$",
			"segments": [[{
				"content": "playground",
				"dynamic": false,
				"spread": false
			}]],
			"params": [],
			"component": "src/pages/playground/index.astro",
			"pathname": "/playground",
			"prerender": false,
			"fallbackRoutes": [],
			"distURL": [],
			"origin": "project",
			"_meta": { "trailingSlash": "ignore" }
		}
	}
].map(deserializeRouteInfo);
// \0virtual:astro:pages
var _page0 = () => import("./chunks/generic_Buuz6t_Q.mjs").then((n) => n.t);
var _page1 = () => import("./chunks/verify_DjaNk493.mjs");
var _page2 = () => import("./chunks/episode-1_KFbq7dVS.mjs");
var _page3 = () => import("./chunks/episode-2_DECAklDM.mjs");
var _page4 = () => import("./chunks/episode-3_BDGNjZg3.mjs");
var _page5 = () => import("./chunks/episode-4_DeHWhq5O.mjs");
var _page6 = () => import("./chunks/index_C7PESi4q.mjs");
var _page7 = () => import("./chunks/index_CGELrVY8.mjs");
var _page8 = () => import("./chunks/index_COOuORFq.mjs");
var _page9 = () => import("./chunks/index_yYJn2dYF.mjs");
var _page10 = () => import("./chunks/index_D9C_Mtxh.mjs");
var _page11 = () => import("./chunks/index_B0C-9Kia.mjs");
var _page12 = () => import("./chunks/index_DdEdvrTx.mjs");
var _page13 = () => import("./chunks/index_CI3XSRWl.mjs");
var _page14 = () => import("./chunks/index_D3Rtx42h.mjs");
var _page15 = () => import("./chunks/index_CI-vuSUL.mjs");
var pageMap = /* @__PURE__ */ new Map([
	["node_modules/astro/dist/assets/endpoint/generic.js", _page0],
	["src/pages/api/recaptcha/verify.js", _page1],
	["src/pages/farce/episode-1.astro", _page2],
	["src/pages/farce/episode-2.astro", _page3],
	["src/pages/farce/episode-3.astro", _page4],
	["src/pages/farce/episode-4.astro", _page5],
	["src/pages/playground/tools/code-editor/index.astro", _page6],
	["src/pages/playground/tools/color-picker/index.astro", _page7],
	["src/pages/playground/tools/image-compressor/index.astro", _page8],
	["src/pages/playground/tools/memo/index.astro", _page9],
	["src/pages/playground/tools/password/index.astro", _page10],
	["src/pages/playground/tools/pdf-toolkit/index.astro", _page11],
	["src/pages/playground/tools/regex-tester/index.astro", _page12],
	["src/pages/playground/tools/study/index.astro", _page13],
	["src/pages/playground/tools/index.astro", _page14],
	["src/pages/playground/index.astro", _page15]
]);
// \0virtual:astro:manifest
var _manifest = deserializeManifest({"rootDir":"../../../","cacheDir":"../../../node_modules/.astro/","outDir":"../../../dist/","srcDir":"../../../src/","publicDir":"../../../public/","buildClientDir":"../../../dist/client/","buildServerDir":"./","adapterName":"@astrojs/vercel","assetsDir":"_astro","routes":[{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"page","component":"_server-islands.astro","params":["name"],"segments":[[{"content":"_server-islands","dynamic":false,"spread":false}],[{"content":"name","dynamic":true,"spread":false}]],"pattern":"^\\/_server-islands\\/([^/]+?)\\/?$","prerender":false,"isIndex":false,"fallbackRoutes":[],"route":"/_server-islands/[name]","origin":"internal","distURL":[],"_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/_image","component":"node_modules/astro/dist/assets/endpoint/generic.js","params":[],"pathname":"/_image","pattern":"^\\/_image\\/?$","segments":[[{"content":"_image","dynamic":false,"spread":false}]],"type":"endpoint","prerender":false,"fallbackRoutes":[],"distURL":[],"isIndex":false,"origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/404","isIndex":false,"type":"page","pattern":"^\\/404\\/?$","segments":[[{"content":"404","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/404.astro","pathname":"/404","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/418","isIndex":false,"type":"page","pattern":"^\\/418\\/?$","segments":[[{"content":"418","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/418.astro","pathname":"/418","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/about","isIndex":false,"type":"page","pattern":"^\\/about\\/?$","segments":[[{"content":"about","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/about.astro","pathname":"/about","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/account/profile","isIndex":false,"type":"page","pattern":"^\\/account\\/profile\\/?$","segments":[[{"content":"account","dynamic":false,"spread":false}],[{"content":"profile","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/account/profile.astro","pathname":"/account/profile","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/account/settings","isIndex":false,"type":"page","pattern":"^\\/account\\/settings\\/?$","segments":[[{"content":"account","dynamic":false,"spread":false}],[{"content":"settings","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/account/settings.astro","pathname":"/account/settings","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/account","isIndex":true,"type":"page","pattern":"^\\/account\\/?$","segments":[[{"content":"account","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/account/index.astro","pathname":"/account","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/api/recaptcha/verify","isIndex":false,"type":"endpoint","pattern":"^\\/api\\/recaptcha\\/verify\\/?$","segments":[[{"content":"api","dynamic":false,"spread":false}],[{"content":"recaptcha","dynamic":false,"spread":false}],[{"content":"verify","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/api/recaptcha/verify.js","pathname":"/api/recaptcha/verify","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/auth/callback","isIndex":false,"type":"page","pattern":"^\\/auth\\/callback\\/?$","segments":[[{"content":"auth","dynamic":false,"spread":false}],[{"content":"callback","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/auth/callback.astro","pathname":"/auth/callback","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/blog/[slug]","isIndex":false,"type":"page","pattern":"^\\/blog\\/([^/]+?)\\/?$","segments":[[{"content":"blog","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}]],"params":["slug"],"component":"src/pages/blog/[slug].astro","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/blog","isIndex":false,"type":"page","pattern":"^\\/blog\\/?$","segments":[[{"content":"blog","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/blog.astro","pathname":"/blog","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/blogs/[slug]","isIndex":false,"type":"page","pattern":"^\\/blogs\\/([^/]+?)\\/?$","segments":[[{"content":"blogs","dynamic":false,"spread":false}],[{"content":"slug","dynamic":true,"spread":false}]],"params":["slug"],"component":"src/pages/blogs/[slug].astro","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/blogs","isIndex":false,"type":"page","pattern":"^\\/blogs\\/?$","segments":[[{"content":"blogs","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/blogs.astro","pathname":"/blogs","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/bug-report","isIndex":false,"type":"page","pattern":"^\\/bug-report\\/?$","segments":[[{"content":"bug-report","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/bug-report.astro","pathname":"/bug-report","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/characters","isIndex":false,"type":"page","pattern":"^\\/characters\\/?$","segments":[[{"content":"characters","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/characters.astro","pathname":"/characters","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/contact","isIndex":true,"type":"page","pattern":"^\\/contact\\/?$","segments":[[{"content":"contact","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/contact/index.astro","pathname":"/contact","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"inline","content":".episode {\r\n  width: min(900px, 100%);\r\n  margin: 0 auto;\r\n  padding: 48px 20px 80px;\r\n}\r\n\r\n.episode-header {\r\n  margin-bottom: 48px;\r\n  text-align: center;\r\n}\r\n\r\n.episode-label,\r\n.preview-label {\r\n  color: var(--accent);\r\n  font-size: 0.8rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.15em;\r\n}\r\n\r\n.episode-header h1 {\r\n  margin: 16px 0;\r\n  font-size: clamp(2rem, 6vw, 3.5rem);\r\n}\r\n\r\n.episode-description {\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n}\r\n\r\n.story {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 24px;\r\n}\r\n\r\n.talk {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  gap: 16px;\r\n  max-width: 85%;\r\n}\r\n\r\n.talk.jaku {\r\n  align-self: flex-start;\r\n}\r\n\r\n.talk.kokotu {\r\n  align-self: flex-end;\r\n  flex-direction: row-reverse;\r\n}\r\n\r\n.talk.upunushi {\r\n  align-self: center;\r\n}\r\n\r\n.avatar {\r\n  width: 64px;\r\n  height: 64px;\r\n  flex-shrink: 0;\r\n  object-fit: contain;\r\n  border-radius: 50%;\r\n}\r\n\r\n.speech {\r\n  margin: 0;\r\n  padding: 16px 20px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 18px;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  line-height: 1.9;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.jaku .speech {\r\n  border-top-left-radius: 4px;\r\n}\r\n\r\n.kokotu .speech {\r\n  border-top-right-radius: 4px;\r\n}\r\n\r\n.upunushi .speech {\r\n  border-color: var(--accent);\r\n  border-radius: 18px;\r\n}\r\n\r\n.scene-image {\r\n  margin: 8px auto;\r\n  width: 100%;\r\n  text-align: center;\r\n}\r\n\r\n.scene-image img {\r\n  display: block;\r\n  width: auto;\r\n  max-width: 100%;\r\n  max-height: 620px;\r\n  margin: 0 auto;\r\n  border-radius: 16px;\r\n  object-fit: contain;\r\n}\r\n\r\n.scene-note {\r\n  margin: 8px 0;\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n  font-size: 0.9rem;\r\n  text-align: center;\r\n}\r\n\r\n.system-message {\r\n  padding: 18px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 12px;\r\n  font-size: 1rem;\r\n  text-align: center;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.next-preview {\r\n  margin-top: 64px;\r\n  padding: 28px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 20px;\r\n  text-align: center;\r\n}\r\n\r\n.next-preview h2 {\r\n  margin: 8px 0;\r\n}\r\n\r\n.episode-navigation {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  flex-wrap: wrap;\r\n  gap: 16px;\r\n  margin-top: 36px;\r\n}\r\n\r\n.episode-navigation a {\r\n  color: var(--accent);\r\n  text-decoration: none;\r\n}\r\n\r\n.episode-navigation a:hover {\r\n  text-decoration: underline;\r\n}\r\n\r\n/* スクロール演出：最初は非表示 */\r\n.talk,\r\n.scene-image {\r\n  opacity: 0;\r\n  transform: translateY(20px);\r\n  transition:\r\n    opacity 0.6s ease,\r\n    transform 0.6s ease;\r\n}\r\n\r\n/* 画面に入ったら表示 */\r\n.talk.is-visible,\r\n.scene-image.is-visible {\r\n  opacity: 1;\r\n  transform: translateY(0);\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .talk,\r\n  .scene-image {\r\n    opacity: 1;\r\n    transform: none;\r\n    transition: none;\r\n  }\r\n}\r\n"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/farce/episode-1","isIndex":false,"type":"page","pattern":"^\\/farce\\/episode-1\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}],[{"content":"episode-1","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce/episode-1.astro","pathname":"/farce/episode-1","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"inline","content":".episode {\r\n  width: min(900px, 100%);\r\n  margin: 0 auto;\r\n  padding: 48px 20px 80px;\r\n}\r\n\r\n.episode-header {\r\n  margin-bottom: 48px;\r\n  text-align: center;\r\n}\r\n\r\n.episode-label,\r\n.preview-label {\r\n  color: var(--accent);\r\n  font-size: 0.8rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.15em;\r\n}\r\n\r\n.episode-header h1 {\r\n  margin: 16px 0;\r\n  font-size: clamp(2rem, 6vw, 3.5rem);\r\n}\r\n\r\n.episode-description {\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n}\r\n\r\n.story {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 24px;\r\n}\r\n\r\n.talk {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  gap: 16px;\r\n  max-width: 85%;\r\n}\r\n\r\n.talk.jaku {\r\n  align-self: flex-start;\r\n}\r\n\r\n.talk.kokotu {\r\n  align-self: flex-end;\r\n  flex-direction: row-reverse;\r\n}\r\n\r\n.talk.upunushi {\r\n  align-self: center;\r\n}\r\n\r\n.avatar {\r\n  width: 64px;\r\n  height: 64px;\r\n  flex-shrink: 0;\r\n  object-fit: contain;\r\n  border-radius: 50%;\r\n}\r\n\r\n.speech {\r\n  margin: 0;\r\n  padding: 16px 20px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 18px;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  line-height: 1.9;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.jaku .speech {\r\n  border-top-left-radius: 4px;\r\n}\r\n\r\n.kokotu .speech {\r\n  border-top-right-radius: 4px;\r\n}\r\n\r\n.upunushi .speech {\r\n  border-color: var(--accent);\r\n  border-radius: 18px;\r\n}\r\n\r\n.scene-image {\r\n  margin: 8px auto;\r\n  width: 100%;\r\n  text-align: center;\r\n}\r\n\r\n.scene-image img {\r\n  display: block;\r\n  width: auto;\r\n  max-width: 100%;\r\n  max-height: 620px;\r\n  margin: 0 auto;\r\n  border-radius: 16px;\r\n  object-fit: contain;\r\n}\r\n\r\n.scene-note {\r\n  margin: 8px 0;\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n  font-size: 0.9rem;\r\n  text-align: center;\r\n}\r\n\r\n.system-message {\r\n  padding: 18px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 12px;\r\n  font-size: 1rem;\r\n  text-align: center;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.next-preview {\r\n  margin-top: 64px;\r\n  padding: 28px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 20px;\r\n  text-align: center;\r\n}\r\n\r\n.next-preview h2 {\r\n  margin: 8px 0;\r\n}\r\n\r\n.episode-navigation {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  flex-wrap: wrap;\r\n  gap: 16px;\r\n  margin-top: 36px;\r\n}\r\n\r\n.episode-navigation a {\r\n  color: var(--accent);\r\n  text-decoration: none;\r\n}\r\n\r\n.episode-navigation a:hover {\r\n  text-decoration: underline;\r\n}\r\n\r\n/* スクロール演出：最初は非表示 */\r\n.talk,\r\n.scene-image {\r\n  opacity: 0;\r\n  transform: translateY(20px);\r\n  transition:\r\n    opacity 0.6s ease,\r\n    transform 0.6s ease;\r\n}\r\n\r\n/* 画面に入ったら表示 */\r\n.talk.is-visible,\r\n.scene-image.is-visible {\r\n  opacity: 1;\r\n  transform: translateY(0);\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .talk,\r\n  .scene-image {\r\n    opacity: 1;\r\n    transform: none;\r\n    transition: none;\r\n  }\r\n}\r\n"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/farce/episode-2","isIndex":false,"type":"page","pattern":"^\\/farce\\/episode-2\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}],[{"content":"episode-2","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce/episode-2.astro","pathname":"/farce/episode-2","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"inline","content":".episode {\r\n  width: min(900px, 100%);\r\n  margin: 0 auto;\r\n  padding: 48px 20px 80px;\r\n}\r\n\r\n.episode-header {\r\n  margin-bottom: 48px;\r\n  text-align: center;\r\n}\r\n\r\n.episode-label,\r\n.preview-label {\r\n  color: var(--accent);\r\n  font-size: 0.8rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.15em;\r\n}\r\n\r\n.episode-header h1 {\r\n  margin: 16px 0;\r\n  font-size: clamp(2rem, 6vw, 3.5rem);\r\n}\r\n\r\n.episode-description {\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n}\r\n\r\n.story {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 24px;\r\n}\r\n\r\n.talk {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  gap: 16px;\r\n  max-width: 85%;\r\n}\r\n\r\n.talk.jaku {\r\n  align-self: flex-start;\r\n}\r\n\r\n.talk.kokotu {\r\n  align-self: flex-end;\r\n  flex-direction: row-reverse;\r\n}\r\n\r\n.talk.upunushi {\r\n  align-self: center;\r\n}\r\n\r\n.avatar {\r\n  width: 64px;\r\n  height: 64px;\r\n  flex-shrink: 0;\r\n  object-fit: contain;\r\n  border-radius: 50%;\r\n}\r\n\r\n.speech {\r\n  margin: 0;\r\n  padding: 16px 20px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 18px;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  line-height: 1.9;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.jaku .speech {\r\n  border-top-left-radius: 4px;\r\n}\r\n\r\n.kokotu .speech {\r\n  border-top-right-radius: 4px;\r\n}\r\n\r\n.upunushi .speech {\r\n  border-color: var(--accent);\r\n  border-radius: 18px;\r\n}\r\n\r\n.scene-image {\r\n  margin: 8px auto;\r\n  width: 100%;\r\n  text-align: center;\r\n}\r\n\r\n.scene-image img {\r\n  display: block;\r\n  width: auto;\r\n  max-width: 100%;\r\n  max-height: 620px;\r\n  margin: 0 auto;\r\n  border-radius: 16px;\r\n  object-fit: contain;\r\n}\r\n\r\n.scene-note {\r\n  margin: 8px 0;\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n  font-size: 0.9rem;\r\n  text-align: center;\r\n}\r\n\r\n.system-message {\r\n  padding: 18px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 12px;\r\n  font-size: 1rem;\r\n  text-align: center;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.next-preview {\r\n  margin-top: 64px;\r\n  padding: 28px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 20px;\r\n  text-align: center;\r\n}\r\n\r\n.next-preview h2 {\r\n  margin: 8px 0;\r\n}\r\n\r\n.episode-navigation {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  flex-wrap: wrap;\r\n  gap: 16px;\r\n  margin-top: 36px;\r\n}\r\n\r\n.episode-navigation a {\r\n  color: var(--accent);\r\n  text-decoration: none;\r\n}\r\n\r\n.episode-navigation a:hover {\r\n  text-decoration: underline;\r\n}\r\n\r\n/* スクロール演出：最初は非表示 */\r\n.talk,\r\n.scene-image {\r\n  opacity: 0;\r\n  transform: translateY(20px);\r\n  transition:\r\n    opacity 0.6s ease,\r\n    transform 0.6s ease;\r\n}\r\n\r\n/* 画面に入ったら表示 */\r\n.talk.is-visible,\r\n.scene-image.is-visible {\r\n  opacity: 1;\r\n  transform: translateY(0);\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .talk,\r\n  .scene-image {\r\n    opacity: 1;\r\n    transform: none;\r\n    transition: none;\r\n  }\r\n}\r\n"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/farce/episode-3","isIndex":false,"type":"page","pattern":"^\\/farce\\/episode-3\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}],[{"content":"episode-3","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce/episode-3.astro","pathname":"/farce/episode-3","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"inline","content":".episode {\r\n  width: min(900px, 100%);\r\n  margin: 0 auto;\r\n  padding: 48px 20px 80px;\r\n}\r\n\r\n.episode-header {\r\n  margin-bottom: 48px;\r\n  text-align: center;\r\n}\r\n\r\n.episode-label,\r\n.preview-label {\r\n  color: var(--accent);\r\n  font-size: 0.8rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.15em;\r\n}\r\n\r\n.episode-header h1 {\r\n  margin: 16px 0;\r\n  font-size: clamp(2rem, 6vw, 3.5rem);\r\n}\r\n\r\n.episode-description {\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n}\r\n\r\n.story {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 24px;\r\n}\r\n\r\n.talk {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  gap: 16px;\r\n  max-width: 85%;\r\n}\r\n\r\n.talk.jaku {\r\n  align-self: flex-start;\r\n}\r\n\r\n.talk.kokotu {\r\n  align-self: flex-end;\r\n  flex-direction: row-reverse;\r\n}\r\n\r\n.talk.upunushi {\r\n  align-self: center;\r\n}\r\n\r\n.avatar {\r\n  width: 64px;\r\n  height: 64px;\r\n  flex-shrink: 0;\r\n  object-fit: contain;\r\n  border-radius: 50%;\r\n}\r\n\r\n.speech {\r\n  margin: 0;\r\n  padding: 16px 20px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 18px;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  line-height: 1.9;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.jaku .speech {\r\n  border-top-left-radius: 4px;\r\n}\r\n\r\n.kokotu .speech {\r\n  border-top-right-radius: 4px;\r\n}\r\n\r\n.upunushi .speech {\r\n  border-color: var(--accent);\r\n  border-radius: 18px;\r\n}\r\n\r\n.scene-image {\r\n  margin: 8px auto;\r\n  width: 100%;\r\n  text-align: center;\r\n}\r\n\r\n.scene-image img {\r\n  display: block;\r\n  width: auto;\r\n  max-width: 100%;\r\n  max-height: 620px;\r\n  margin: 0 auto;\r\n  border-radius: 16px;\r\n  object-fit: contain;\r\n}\r\n\r\n.scene-note {\r\n  margin: 8px 0;\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n  font-size: 0.9rem;\r\n  text-align: center;\r\n}\r\n\r\n.system-message {\r\n  padding: 18px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 12px;\r\n  font-size: 1rem;\r\n  text-align: center;\r\n  overflow-wrap: anywhere;\r\n}\r\n\r\n.next-preview {\r\n  margin-top: 64px;\r\n  padding: 28px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 20px;\r\n  text-align: center;\r\n}\r\n\r\n.next-preview h2 {\r\n  margin: 8px 0;\r\n}\r\n\r\n.episode-navigation {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  flex-wrap: wrap;\r\n  gap: 16px;\r\n  margin-top: 36px;\r\n}\r\n\r\n.episode-navigation a {\r\n  color: var(--accent);\r\n  text-decoration: none;\r\n}\r\n\r\n.episode-navigation a:hover {\r\n  text-decoration: underline;\r\n}\r\n\r\n/* スクロール演出：最初は非表示 */\r\n.talk,\r\n.scene-image {\r\n  opacity: 0;\r\n  transform: translateY(20px);\r\n  transition:\r\n    opacity 0.6s ease,\r\n    transform 0.6s ease;\r\n}\r\n\r\n/* 画面に入ったら表示 */\r\n.talk.is-visible,\r\n.scene-image.is-visible {\r\n  opacity: 1;\r\n  transform: translateY(0);\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .talk,\r\n  .scene-image {\r\n    opacity: 1;\r\n    transform: none;\r\n    transition: none;\r\n  }\r\n}\r\n"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/farce/episode-4","isIndex":false,"type":"page","pattern":"^\\/farce\\/episode-4\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}],[{"content":"episode-4","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce/episode-4.astro","pathname":"/farce/episode-4","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/farce/episode-5","isIndex":false,"type":"page","pattern":"^\\/farce\\/episode-5\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}],[{"content":"episode-5","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce/episode-5.astro","pathname":"/farce/episode-5","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/farce","isIndex":false,"type":"page","pattern":"^\\/farce\\/?$","segments":[[{"content":"farce","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/farce.astro","pathname":"/farce","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/help","isIndex":true,"type":"page","pattern":"^\\/help\\/?$","segments":[[{"content":"help","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/help/index.astro","pathname":"/help","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/likes","isIndex":false,"type":"page","pattern":"^\\/likes\\/?$","segments":[[{"content":"likes","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/likes.astro","pathname":"/likes","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/links","isIndex":false,"type":"page","pattern":"^\\/links\\/?$","segments":[[{"content":"links","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/links.astro","pathname":"/links","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/login","isIndex":false,"type":"page","pattern":"^\\/login\\/?$","segments":[[{"content":"login","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/login.astro","pathname":"/login","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/news","isIndex":false,"type":"page","pattern":"^\\/news\\/?$","segments":[[{"content":"news","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/news.astro","pathname":"/news","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/notifications","isIndex":true,"type":"page","pattern":"^\\/notifications\\/?$","segments":[[{"content":"notifications","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/notifications/index.astro","pathname":"/notifications","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.JrOyv1dW.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"},{"type":"external","src":"_astro/index.6Vcd6Gwo.css"}],"routeData":{"route":"/playground/tools/code-editor","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/code-editor\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"code-editor","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/code-editor/index.astro","pathname":"/playground/tools/code-editor","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.DqfnG_Yc.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/color-picker","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/color-picker\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"color-picker","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/color-picker/index.astro","pathname":"/playground/tools/color-picker","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.BLHu00wj.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/image-compressor","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/image-compressor\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"image-compressor","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/image-compressor/index.astro","pathname":"/playground/tools/image-compressor","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.DdTJ5k19.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/memo","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/memo\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"memo","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/memo/index.astro","pathname":"/playground/tools/memo","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.DFfDMOCO.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/password","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/password\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"password","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/password/index.astro","pathname":"/playground/tools/password","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.CjfJUKw3.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/pdf-toolkit","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/pdf-toolkit\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"pdf-toolkit","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/pdf-toolkit/index.astro","pathname":"/playground/tools/pdf-toolkit","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.B8vz_HuH.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/regex-tester","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/regex-tester\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"regex-tester","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/regex-tester/index.astro","pathname":"/playground/tools/regex-tester","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.wT9-Das_.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools/study","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/study\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}],[{"content":"study","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/study/index.astro","pathname":"/playground/tools/study","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"inline","content":".tools-page {\r\n  width: min(1100px, calc(100% - 40px));\r\n  margin: 0 auto;\r\n  padding-bottom: 100px;\r\n}\r\n\r\n/* Hero */\r\n\r\n.tools-hero {\r\n  padding: 100px 0 85px;\r\n}\r\n\r\n.tools-hero-content {\r\n  max-width: 700px;\r\n}\r\n\r\n.tools-eyebrow,\r\n.tools-section-label {\r\n  color: var(--accent);\r\n  font-size: 0.72rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.14em;\r\n}\r\n\r\n.tools-hero h1 {\r\n  margin: 18px 0;\r\n  font-size: clamp(3.5rem, 9vw, 6rem);\r\n  letter-spacing: -0.07em;\r\n  line-height: 1;\r\n}\r\n\r\n.tools-description {\r\n  color: var(--text);\r\n  opacity: 0.7;\r\n  font-size: 1rem;\r\n  line-height: 1.9;\r\n}\r\n\r\n/* Collection */\r\n\r\n.tools-collection,\r\n.tools-upcoming {\r\n  margin-top: 20px;\r\n}\r\n\r\n.tools-heading {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  align-items: end;\r\n  margin-bottom: 28px;\r\n}\r\n\r\n.tools-heading h2 {\r\n  margin: 8px 0 0;\r\n  font-size: 1.8rem;\r\n  letter-spacing: -0.04em;\r\n}\r\n\r\n.tools-count {\r\n  color: var(--text);\r\n  opacity: 0.5;\r\n  font-size: 0.75rem;\r\n  letter-spacing: 0.1em;\r\n}\r\n\r\n/* Cards */\r\n\r\n.tools-grid {\r\n  display: grid;\r\n  grid-template-columns: repeat(3, minmax(0, 1fr));\r\n  gap: 18px;\r\n}\r\n\r\n.tool-card {\r\n  min-height: 230px;\r\n  display: flex;\r\n  flex-direction: column;\r\n  justify-content: space-between;\r\n  padding: 25px;\r\n  border: 1px solid var(--border);\r\n  border-radius: 20px;\r\n  background: var(--bg);\r\n  color: var(--text);\r\n  text-decoration: none;\r\n  transition:\r\n    transform 0.25s ease,\r\n    border-color 0.25s ease,\r\n    box-shadow 0.25s ease;\r\n}\r\n\r\na.tool-card:hover {\r\n  transform: translateY(-5px);\r\n  border-color: var(--accent);\r\n  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.06);\r\n}\r\n\r\n.tool-card-top,\r\n.tool-card-bottom {\r\n  display: flex;\r\n  justify-content: space-between;\r\n  align-items: center;\r\n}\r\n\r\n.tool-icon {\r\n  font-size: 1.8rem;\r\n}\r\n\r\n.tool-number,\r\n.tool-card-bottom,\r\n.tool-status {\r\n  color: var(--text);\r\n  opacity: 0.5;\r\n  font-size: 0.7rem;\r\n  letter-spacing: 0.08em;\r\n}\r\n\r\n.tool-card-content {\r\n  margin: 28px 0;\r\n}\r\n\r\n.tool-card-content h3 {\r\n  margin: 0 0 10px;\r\n  font-size: 1.25rem;\r\n  letter-spacing: -0.03em;\r\n}\r\n\r\n.tool-card-content p {\r\n  margin: 0;\r\n  color: var(--text);\r\n  opacity: 0.65;\r\n  font-size: 0.85rem;\r\n  line-height: 1.8;\r\n}\r\n\r\n.tool-arrow {\r\n  font-size: 1.1rem;\r\n  transition: transform 0.2s ease;\r\n}\r\n\r\n.tool-card:hover .tool-arrow {\r\n  transform: translate(3px, -3px);\r\n}\r\n\r\n/* Upcoming */\r\n\r\n.tools-upcoming {\r\n  margin-top: 65px;\r\n}\r\n\r\n.tools-upcoming > .tools-section-label {\r\n  margin-bottom: 20px;\r\n}\r\n\r\n.tool-card-disabled {\r\n  opacity: 0.55;\r\n}\r\n\r\n/* Footer message */\r\n\r\n.tools-footer-message {\r\n  margin-top: 100px;\r\n  padding: 45px 20px;\r\n  border-top: 1px solid var(--border);\r\n  text-align: center;\r\n}\r\n\r\n.tools-footer-message > p:first-child {\r\n  color: var(--accent);\r\n  font-size: 0.7rem;\r\n  font-weight: 700;\r\n  letter-spacing: 0.15em;\r\n}\r\n\r\n.tools-footer-message h2 {\r\n  margin: 15px 0;\r\n  font-size: clamp(1.5rem, 4vw, 2.2rem);\r\n  letter-spacing: -0.04em;\r\n}\r\n\r\n.tools-footer-message > p:last-child {\r\n  color: var(--text);\r\n  opacity: 0.6;\r\n  font-size: 0.85rem;\r\n}\r\n\r\n/* Responsive */\r\n\r\n@media (max-width: 750px) {\r\n  .tools-page {\r\n    width: calc(100% - 32px);\r\n  }\r\n\r\n  .tools-hero {\r\n    padding: 75px 0 65px;\r\n  }\r\n\r\n  .tools-grid {\r\n    grid-template-columns: repeat(2, minmax(0, 1fr));\r\n    gap: 12px;\r\n  }\r\n\r\n  .tool-card {\r\n    min-height: 210px;\r\n    padding: 18px;\r\n    border-radius: 16px;\r\n  }\r\n\r\n  .tool-card-content h3 {\r\n    font-size: 1.05rem;\r\n  }\r\n\r\n  .tool-card-content p {\r\n    font-size: 0.78rem;\r\n  }\r\n\r\n  .tools-footer-message {\r\n    margin-top: 70px;\r\n  }\r\n}\r\n\r\n@media (max-width: 420px) {\r\n  .tools-grid {\r\n    grid-template-columns: 1fr;\r\n  }\r\n\r\n  .tool-card {\r\n    min-height: 190px;\r\n  }\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .tool-card,\r\n  .tool-arrow {\r\n    transition: none;\r\n  }\r\n\r\n  a.tool-card:hover {\r\n    transform: none;\r\n  }\r\n}\r\n"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground/tools","isIndex":true,"type":"page","pattern":"^\\/playground\\/tools\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}],[{"content":"tools","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/tools/index.astro","pathname":"/playground/tools","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"_astro/index.6HdVVfQo.css"},{"type":"external","src":"_astro/BaseLayout.tog3k87m.css"}],"routeData":{"route":"/playground","isIndex":true,"type":"page","pattern":"^\\/playground\\/?$","segments":[[{"content":"playground","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/playground/index.astro","pathname":"/playground","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/privacy","isIndex":false,"type":"page","pattern":"^\\/privacy\\/?$","segments":[[{"content":"privacy","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/privacy.astro","pathname":"/privacy","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/profile","isIndex":false,"type":"page","pattern":"^\\/profile\\/?$","segments":[[{"content":"profile","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/profile.astro","pathname":"/profile","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/search","isIndex":false,"type":"page","pattern":"^\\/search\\/?$","segments":[[{"content":"search","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/search.astro","pathname":"/search","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/terms","isIndex":false,"type":"page","pattern":"^\\/terms\\/?$","segments":[[{"content":"terms","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/terms.astro","pathname":"/terms","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/","isIndex":true,"type":"page","pattern":"^\\/$","segments":[],"params":[],"component":"src/pages/index.astro","pathname":"/","prerender":true,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}}],"serverLike":true,"middlewareMode":"classic","site":"https://jaku.runs-at.dev","base":"/","serverIslandRoutePrefix":"/_server-islands/","trailingSlash":"ignore","compressHTML":"jsx","componentMetadata":[["/src/pages/404.astro",{"propagation":"none","containsHead":true}],["/src/pages/418.astro",{"propagation":"none","containsHead":true}],["/src/pages/about.astro",{"propagation":"none","containsHead":true}],["/src/pages/account/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/account/profile.astro",{"propagation":"none","containsHead":true}],["/src/pages/account/settings.astro",{"propagation":"none","containsHead":true}],["/src/pages/auth/callback.astro",{"propagation":"none","containsHead":true}],["/src/pages/blog.astro",{"propagation":"none","containsHead":true}],["/src/pages/blog/[slug].astro",{"propagation":"none","containsHead":true}],["/src/pages/blogs.astro",{"propagation":"none","containsHead":true}],["/src/pages/blogs/[slug].astro",{"propagation":"none","containsHead":true}],["/src/pages/bug-report.astro",{"propagation":"none","containsHead":true}],["/src/pages/characters.astro",{"propagation":"none","containsHead":true}],["/src/pages/contact/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/farce.astro",{"propagation":"none","containsHead":true}],["/src/pages/help/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/likes.astro",{"propagation":"none","containsHead":true}],["/src/pages/links.astro",{"propagation":"none","containsHead":true}],["/src/pages/login.astro",{"propagation":"none","containsHead":true}],["/src/pages/news.astro",{"propagation":"none","containsHead":true}],["/src/pages/notifications/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/privacy.astro",{"propagation":"none","containsHead":true}],["/src/pages/profile.astro",{"propagation":"none","containsHead":true}],["/src/pages/search.astro",{"propagation":"none","containsHead":true}],["/src/pages/terms.astro",{"propagation":"none","containsHead":true}],["/src/pages/farce/episode-1.astro",{"propagation":"none","containsHead":true}],["/src/pages/farce/episode-2.astro",{"propagation":"none","containsHead":true}],["/src/pages/farce/episode-3.astro",{"propagation":"none","containsHead":true}],["/src/pages/farce/episode-4.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/code-editor/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/color-picker/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/image-compressor/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/memo/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/password/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/pdf-toolkit/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/regex-tester/index.astro",{"propagation":"none","containsHead":true}],["/src/pages/playground/tools/study/index.astro",{"propagation":"none","containsHead":true}]],"renderers":[],"clientDirectives":[["idle","(function(){let e=(e,t)=>{let n=async()=>{await(await e())()},r=typeof t.value==`object`?t.value:void 0,i={timeout:r==null?void 0:r.timeout};`requestIdleCallback`in window?window.requestIdleCallback(n,i):setTimeout(n,i.timeout||200)};(self.Astro||(self.Astro={})).idle=e,window.dispatchEvent(new Event(`astro:idle`))})();"],["load","(function(){let e=async e=>{await(await e())()};(self.Astro||(self.Astro={})).load=e,window.dispatchEvent(new Event(`astro:load`))})();"],["media","(function(){let e=(e,t)=>{let n=async()=>{await(await e())()};if(t.value){let e=matchMedia(t.value);e.matches?n():e.addEventListener(`change`,n,{once:!0})}};(self.Astro||(self.Astro={})).media=e,window.dispatchEvent(new Event(`astro:media`))})();"],["only","(function(){let e=async e=>{await(await e())()};(self.Astro||(self.Astro={})).only=e,window.dispatchEvent(new Event(`astro:only`))})();"],["visible","(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()},i=typeof t.value==`object`?t.value:void 0,a={rootMargin:i==null?void 0:i.rootMargin},o=new IntersectionObserver(e=>{for(let t of e)if(t.isIntersecting){o.disconnect(),r();break}},a);for(let e of n.children)o.observe(e)};(self.Astro||(self.Astro={})).visible=e,window.dispatchEvent(new Event(`astro:visible`))})();"]],"entryModules":{"\u0000virtual:astro:middleware":"virtual_astro_middleware.mjs","\u0000virtual:astro:server-island-manifest":"chunks/_virtual_astro_server-island-manifest_BhTW5IeR.mjs","\u0000virtual:astro:session-driver":"chunks/_virtual_astro_session-driver_BWWe3pKI.mjs","\u0000virtual:astro:actions/noop-entrypoint":"chunks/noop-entrypoint_CxXy0p4B.mjs","/node_modules/@astrojs/react-renderer/dist/vnode-children.js":"chunks/vnode-children_Cim6lWD7.mjs","@astrojs/vercel/entrypoint":"entry.mjs","\u0000virtual:astro:page:src/pages/farce/episode-1@_@astro":"chunks/episode-1_KFbq7dVS.mjs","\u0000virtual:astro:page:src/pages/farce/episode-2@_@astro":"chunks/episode-2_DECAklDM.mjs","\u0000virtual:astro:page:src/pages/farce/episode-3@_@astro":"chunks/episode-3_BDGNjZg3.mjs","\u0000virtual:astro:page:src/pages/farce/episode-4@_@astro":"chunks/episode-4_DeHWhq5O.mjs","\u0000virtual:astro:page:node_modules/astro/dist/assets/endpoint/generic@_@js":"chunks/generic_Buuz6t_Q.mjs","\u0000virtual:astro:page:src/pages/playground/tools/pdf-toolkit/index@_@astro":"chunks/index_B0C-9Kia.mjs","\u0000virtual:astro:page:src/pages/playground/tools/code-editor/index@_@astro":"chunks/index_C7PESi4q.mjs","\u0000virtual:astro:page:src/pages/playground/tools/color-picker/index@_@astro":"chunks/index_CGELrVY8.mjs","\u0000virtual:astro:page:src/pages/playground/index@_@astro":"chunks/index_CI-vuSUL.mjs","\u0000virtual:astro:page:src/pages/playground/tools/study/index@_@astro":"chunks/index_CI3XSRWl.mjs","\u0000virtual:astro:page:src/pages/playground/tools/image-compressor/index@_@astro":"chunks/index_COOuORFq.mjs","\u0000virtual:astro:page:src/pages/playground/tools/index@_@astro":"chunks/index_D3Rtx42h.mjs","\u0000virtual:astro:page:src/pages/playground/tools/password/index@_@astro":"chunks/index_D9C_Mtxh.mjs","\u0000virtual:astro:page:src/pages/playground/tools/regex-tester/index@_@astro":"chunks/index_DdEdvrTx.mjs","\u0000virtual:astro:page:src/pages/playground/tools/memo/index@_@astro":"chunks/index_yYJn2dYF.mjs","/node_modules/astro/dist/assets/services/sharp.js":"chunks/sharp_cK9aRr8C.mjs","\u0000virtual:astro:page:src/pages/api/recaptcha/verify@_@js":"chunks/verify_DjaNk493.mjs","/src/layouts/BaseLayout.astro?astro&type=script&index=0&lang.ts":"_astro/BaseLayout.astro_astro_type_script_index_0_lang.CuF21b0C.js","/src/components/LikeButton.astro?astro&type=script&index=0&lang.ts":"_astro/LikeButton.astro_astro_type_script_index_0_lang.DLyqNtSM.js","/src/components/SiteSearch.tsx":"_astro/SiteSearch.Bc7TGFWW.js","/src/pages/about.astro?astro&type=script&index=0&lang.ts":"_astro/about.astro_astro_type_script_index_0_lang.C2z-J5RB.js","/src/pages/auth/callback.astro?astro&type=script&index=0&lang.ts":"_astro/callback.astro_astro_type_script_index_0_lang.gfpTKMkp.js","/src/pages/characters.astro?astro&type=script&index=0&lang.ts":"_astro/characters.astro_astro_type_script_index_0_lang.CSuRgX5V.js","@astrojs/react/client.js":"_astro/client.BlFhUUlP.js","/src/pages/farce/episode-1.astro?astro&type=script&index=0&lang.ts":"_astro/episode-1.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/src/pages/farce/episode-2.astro?astro&type=script&index=0&lang.ts":"_astro/episode-2.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/src/pages/farce/episode-3.astro?astro&type=script&index=0&lang.ts":"_astro/episode-3.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/src/pages/farce/episode-4.astro?astro&type=script&index=0&lang.ts":"_astro/episode-4.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/src/pages/farce.astro?astro&type=script&index=0&lang.ts":"_astro/farce.astro_astro_type_script_index_0_lang.DOFsl2KF.js","/src/pages/contact/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.5ytSnwmp.js","/src/pages/playground/tools/memo/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.BW_rzic-.js","/src/pages/notifications/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.Beh4oOz4.js","/src/pages/playground/tools/code-editor/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.D0qmNQRc.js","/src/pages/account/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.DGauiDGH.js","/src/pages/playground/tools/regex-tester/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.DQunCSJi.js","/src/pages/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.DwwVgZ7j.js","/src/pages/playground/tools/image-compressor/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.FZqyM65R.js","/src/pages/playground/tools/study/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.N521npq-.js","/src/pages/help/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.VJdl8od9.js","/src/pages/playground/tools/password/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.WNjWjbb3.js","/src/pages/playground/tools/color-picker/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.Z2PpVswa.js","/src/pages/playground/tools/pdf-toolkit/index.astro?astro&type=script&index=0&lang.ts":"_astro/index.astro_astro_type_script_index_0_lang.oxAnL7O8.js","/src/pages/likes.astro?astro&type=script&index=0&lang.ts":"_astro/likes.astro_astro_type_script_index_0_lang.BMT7ds78.js","/src/pages/login.astro?astro&type=script&index=0&lang.ts":"_astro/login.astro_astro_type_script_index_0_lang.BvGbcEzf.js","/src/pages/news.astro?astro&type=script&index=0&lang.ts":"_astro/news.astro_astro_type_script_index_0_lang.DxwMHY_f.js","/src/pages/account/profile.astro?astro&type=script&index=0&lang.ts":"_astro/profile.astro_astro_type_script_index_0_lang.BvGbcEzf.js","/src/pages/profile.astro?astro&type=script&index=0&lang.ts":"_astro/profile.astro_astro_type_script_index_0_lang.pTPj-nzL.js","/src/pages/account/settings.astro?astro&type=script&index=0&lang.ts":"_astro/settings.astro_astro_type_script_index_0_lang.D-gOWTJZ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/abap/abap.js":"_astro/abap.08VXUWAP.js","/node_modules/monaco-editor/esm/vs/languages/definitions/apex/apex.js":"_astro/apex.BWPQTe0t.js","/node_modules/monaco-editor/esm/vs/languages/definitions/azcli/azcli.js":"_astro/azcli.Bc_sGQ0U.js","/node_modules/monaco-editor/esm/vs/languages/definitions/bat/bat.js":"_astro/bat.i0X4ZdIN.js","/node_modules/monaco-editor/esm/vs/languages/definitions/bicep/bicep.js":"_astro/bicep.B5-_aFwp.js","/node_modules/monaco-editor/esm/vs/languages/definitions/cameligo/cameligo.js":"_astro/cameligo.DMUM7wLl.js","/node_modules/monaco-editor/esm/vs/languages/definitions/clojure/clojure.js":"_astro/clojure.Cm7r79vr.js","/node_modules/monaco-editor/esm/vs/languages/definitions/coffee/coffee.js":"_astro/coffee.Ba7i2nA0.js","/node_modules/monaco-editor/esm/vs/languages/definitions/cpp/cpp.js":"_astro/cpp.C7h46wYY.js","/node_modules/monaco-editor/esm/vs/languages/definitions/csharp/csharp.js":"_astro/csharp.BKxtCVv1.js","/node_modules/monaco-editor/esm/vs/languages/definitions/csp/csp.js":"_astro/csp.bTuwJoIa.js","/node_modules/monaco-editor/esm/vs/languages/definitions/css/css.js":"_astro/css.DIMkf-bt.js","/node_modules/monaco-editor/esm/vs/languages/features/css/cssMode.js":"_astro/cssMode.BZFZHEtg.js","/node_modules/monaco-editor/esm/vs/languages/definitions/cypher/cypher.js":"_astro/cypher.CVaqCwHa.js","/node_modules/monaco-editor/esm/vs/languages/definitions/dart/dart.js":"_astro/dart.onAF5SnQ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/dockerfile/dockerfile.js":"_astro/dockerfile.DZFCIeNp.js","/node_modules/monaco-editor/esm/vs/languages/definitions/ecl/ecl.js":"_astro/ecl.94qehhXe.js","/node_modules/monaco-editor/esm/vs/languages/definitions/elixir/elixir.js":"_astro/elixir.DLKbichz.js","/node_modules/monaco-editor/esm/vs/languages/definitions/flow9/flow9.js":"_astro/flow9.C5_-GSwl.js","/node_modules/monaco-editor/esm/vs/languages/definitions/freemarker2/freemarker2.js":"_astro/freemarker2.CvG1LhzJ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/fsharp/fsharp.js":"_astro/fsharp.C8Ef5oNN.js","/node_modules/monaco-editor/esm/vs/languages/definitions/go/go.js":"_astro/go.C-y9NEjX.js","/node_modules/monaco-editor/esm/vs/languages/definitions/graphql/graphql.js":"_astro/graphql.fmXr3nnJ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/handlebars/handlebars.js":"_astro/handlebars.DPU4f0VU.js","/node_modules/monaco-editor/esm/vs/languages/definitions/hcl/hcl.js":"_astro/hcl.CpzslTdj.js","/node_modules/monaco-editor/esm/vs/languages/definitions/html/html.js":"_astro/html.B1z_5KE-.js","/node_modules/monaco-editor/esm/vs/languages/features/html/htmlMode.js":"_astro/htmlMode.CZtwDJiK.js","/node_modules/monaco-editor/esm/vs/languages/definitions/ini/ini.js":"_astro/ini.rItnaP01.js","/node_modules/monaco-editor/esm/vs/languages/definitions/java/java.js":"_astro/java.BEtHBSE6.js","/node_modules/monaco-editor/esm/vs/languages/definitions/javascript/javascript.js":"_astro/javascript.C9oQqiWy.js","/node_modules/monaco-editor/esm/vs/languages/features/json/jsonMode.js":"_astro/jsonMode.BISBnqqk.js","/node_modules/monaco-editor/esm/vs/languages/definitions/julia/julia.js":"_astro/julia.Bri6UV-V.js","/node_modules/monaco-editor/esm/vs/languages/definitions/kotlin/kotlin.js":"_astro/kotlin.BOotOW0E.js","/node_modules/monaco-editor/esm/vs/languages/definitions/less/less.js":"_astro/less.B9JPFI3C.js","/node_modules/monaco-editor/esm/vs/languages/definitions/lexon/lexon.js":"_astro/lexon.CfSJPG6W.js","/node_modules/monaco-editor/esm/vs/languages/definitions/liquid/liquid.js":"_astro/liquid.hL3zx0wX.js","/node_modules/monaco-editor/esm/vs/languages/definitions/lua/lua.js":"_astro/lua.CsQS60Ue.js","/node_modules/monaco-editor/esm/vs/languages/definitions/m3/m3.js":"_astro/m3.D-oSqn_W.js","/node_modules/monaco-editor/esm/vs/languages/definitions/markdown/markdown.js":"_astro/markdown.Cimd5fb3.js","/node_modules/monaco-editor/esm/vs/languages/definitions/mdx/mdx.js":"_astro/mdx.BNJFrUzo.js","/node_modules/monaco-editor/esm/vs/languages/definitions/mips/mips.js":"_astro/mips.CIPQ_RoX.js","/node_modules/monaco-editor/esm/vs/languages/definitions/msdax/msdax.js":"_astro/msdax.DauUninz.js","/node_modules/monaco-editor/esm/vs/languages/definitions/mysql/mysql.js":"_astro/mysql.SOo6toE5.js","/node_modules/monaco-editor/esm/vs/languages/definitions/objective-c/objective-c.js":"_astro/objective-c.FvmIjYaQ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/pascal/pascal.js":"_astro/pascal.DrH0SRf2.js","/node_modules/monaco-editor/esm/vs/languages/definitions/pascaligo/pascaligo.js":"_astro/pascaligo.D-ptJ9y-.js","/node_modules/monaco-editor/esm/vs/languages/definitions/perl/perl.js":"_astro/perl.oz_6vUea.js","/node_modules/monaco-editor/esm/vs/languages/definitions/pgsql/pgsql.js":"_astro/pgsql.DTj74zXo.js","/node_modules/monaco-editor/esm/vs/languages/definitions/php/php.js":"_astro/php.nr791fC2.js","/node_modules/monaco-editor/esm/vs/languages/definitions/pla/pla.js":"_astro/pla.CopQ2nXW.js","/node_modules/monaco-editor/esm/vs/languages/definitions/postiats/postiats.js":"_astro/postiats.43DmfD33.js","/node_modules/monaco-editor/esm/vs/languages/definitions/powerquery/powerquery.js":"_astro/powerquery.D3hlyOfw.js","/node_modules/monaco-editor/esm/vs/languages/definitions/powershell/powershell.js":"_astro/powershell.DmHpPYUd.js","/node_modules/monaco-editor/esm/vs/languages/definitions/protobuf/protobuf.js":"_astro/protobuf.C531GsRP.js","/node_modules/monaco-editor/esm/vs/languages/definitions/pug/pug.js":"_astro/pug.Z5eAx3Zn.js","/node_modules/monaco-editor/esm/vs/languages/definitions/python/python.js":"_astro/python.BOlEi-1O.js","/node_modules/monaco-editor/esm/vs/languages/definitions/qsharp/qsharp.js":"_astro/qsharp.DkqhCAOL.js","/node_modules/monaco-editor/esm/vs/languages/definitions/r/r.js":"_astro/r.BwWrilGY.js","/node_modules/monaco-editor/esm/vs/languages/definitions/razor/razor.js":"_astro/razor.CZAhqxUu.js","/node_modules/monaco-editor/esm/vs/languages/definitions/redis/redis.js":"_astro/redis.ClamHrr6.js","/node_modules/monaco-editor/esm/vs/languages/definitions/redshift/redshift.js":"_astro/redshift.DT7zqm-g.js","/node_modules/monaco-editor/esm/vs/languages/definitions/restructuredtext/restructuredtext.js":"_astro/restructuredtext.BYgofb2h.js","/node_modules/monaco-editor/esm/vs/languages/definitions/ruby/ruby.js":"_astro/ruby.DezsRK8O.js","/node_modules/monaco-editor/esm/vs/languages/definitions/rust/rust.js":"_astro/rust.DdL9SqIa.js","/node_modules/monaco-editor/esm/vs/languages/definitions/sb/sb.js":"_astro/sb.CcwsVR0C.js","/node_modules/monaco-editor/esm/vs/languages/definitions/scala/scala.js":"_astro/scala.DHpiXF5c.js","/node_modules/monaco-editor/esm/vs/languages/definitions/scheme/scheme.js":"_astro/scheme.BeGwcela.js","/node_modules/monaco-editor/esm/vs/languages/definitions/scss/scss.js":"_astro/scss.gp-XZpBa.js","/node_modules/monaco-editor/esm/vs/languages/definitions/shell/shell.js":"_astro/shell.CC2rA5mh.js","/node_modules/monaco-editor/esm/vs/languages/definitions/solidity/solidity.js":"_astro/solidity.BEEn4gHE.js","/node_modules/monaco-editor/esm/vs/languages/definitions/sophia/sophia.js":"_astro/sophia.CRfGWb83.js","/node_modules/monaco-editor/esm/vs/languages/definitions/sparql/sparql.js":"_astro/sparql.D_Lu-MrJ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/sql/sql.js":"_astro/sql.NEE52Syq.js","/node_modules/monaco-editor/esm/vs/languages/definitions/st/st.js":"_astro/st.DbInun42.js","/node_modules/monaco-editor/esm/vs/languages/definitions/swift/swift.js":"_astro/swift.Bxkupp3x.js","/node_modules/monaco-editor/esm/vs/languages/definitions/systemverilog/systemverilog.js":"_astro/systemverilog.Bz4Y3fRF.js","/node_modules/monaco-editor/esm/vs/languages/definitions/tcl/tcl.js":"_astro/tcl.DISqw1ZD.js","/node_modules/monaco-editor/esm/vs/languages/features/typescript/tsMode.js":"_astro/tsMode.DkHFFqbQ.js","/node_modules/monaco-editor/esm/vs/languages/definitions/twig/twig.js":"_astro/twig.De2hgUGE.js","/node_modules/monaco-editor/esm/vs/languages/definitions/typescript/typescript.js":"_astro/typescript.DCx7kBNK.js","/node_modules/monaco-editor/esm/vs/languages/definitions/typespec/typespec.js":"_astro/typespec.B8J7ngcE.js","/node_modules/monaco-editor/esm/vs/languages/definitions/vb/vb.js":"_astro/vb.DV3o63ZY.js","/node_modules/monaco-editor/esm/vs/languages/definitions/wgsl/wgsl.js":"_astro/wgsl.DpFanUEy.js","/node_modules/monaco-editor/esm/vs/languages/definitions/xml/xml.js":"_astro/xml.CNxizOEu.js","/node_modules/monaco-editor/esm/vs/languages/definitions/yaml/yaml.js":"_astro/yaml.Dn7T9o-U.js","astro:scripts/before-hydration.js":""},"inlinedScripts":[["/src/pages/about.astro?astro&type=script&index=0&lang.ts","var e=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=document.querySelectorAll(`[data-reveal]`);if(e)t.forEach(e=>{e.classList.add(`is-visible`)});else{let e=new IntersectionObserver((e,t)=>{e.forEach(e=>{e.isIntersecting&&(e.target.classList.add(`is-visible`),t.unobserve(e.target))})},{threshold:.12,rootMargin:`0px 0px -45px 0px`});t.forEach(t=>{e.observe(t)})}var n=document.querySelector(`.timeline`),r=document.querySelectorAll(`.timeline-item`);if(n&&r.length>0){let t=new IntersectionObserver(e=>{e.forEach(e=>{e.isIntersecting&&(r.forEach(e=>{e.classList.remove(`is-active`)}),e.target.classList.add(`is-active`))})},{rootMargin:`-40% 0px -45% 0px`,threshold:0});if(r.forEach(e=>{t.observe(e)}),e)n.style.setProperty(`--timeline-scale`,`1`);else{let e=!1,t=()=>{let t=n.getBoundingClientRect(),r=window.innerHeight,i=r*.65,a=-t.height+r*.35,o=(i-t.top)/(i-a),s=Math.max(0,Math.min(1,o));n.style.setProperty(`--timeline-scale`,String(s)),e=!1},r=()=>{e||=(window.requestAnimationFrame(t),!0)};window.addEventListener(`scroll`,r,{passive:!0}),window.addEventListener(`resize`,r),t()}}var i=document.querySelectorAll(`.sidebar-link`),a=[...i].map(e=>document.querySelector(e.getAttribute(`href`))).filter(Boolean);if(a.length>0){let t=new IntersectionObserver(t=>{let n=t.filter(e=>e.isIntersecting).sort((e,t)=>t.intersectionRatio-e.intersectionRatio);if(n.length===0)return;let r=n[0].target.id;i.forEach(t=>{let n=t.getAttribute(`href`)===`#${r}`;t.classList.toggle(`is-active`,n),n?(t.setAttribute(`aria-current`,`location`),t.scrollIntoView({behavior:e?`instant`:`smooth`,block:`nearest`,inline:`nearest`})):t.removeAttribute(`aria-current`)})},{rootMargin:`-25% 0px -60% 0px`,threshold:[0,.2,.5,.8]});a.forEach(e=>{t.observe(e)})}var o=document.querySelector(`.about-sidebar`),s=document.querySelector(`.site-footer`);o&&s&&new IntersectionObserver(([e])=>{o.classList.toggle(`is-footer-visible`,e.isIntersecting)},{root:null,threshold:0}).observe(s);"],["/src/pages/characters.astro?astro&type=script&index=0&lang.ts","var e=document.querySelectorAll(`[data-reveal]`);if(!window.matchMedia(`(prefers-reduced-motion: reduce)`).matches&&`IntersectionObserver`in window){document.documentElement.classList.add(`has-character-reveal`);let t=new IntersectionObserver((e,t)=>{e.forEach(e=>{e.isIntersecting&&(e.target.classList.add(`is-visible`),t.unobserve(e.target))})},{threshold:0,rootMargin:`0px 0px 80px 0px`});e.forEach(e=>t.observe(e))}else e.forEach(e=>e.classList.add(`is-visible`));"],["/src/pages/contact/index.astro?astro&type=script&index=0&lang.ts","var e=document.querySelector(`#contact-form`),t=document.querySelector(`#contact-submit`),n=document.querySelector(`#contact-status`),r=`https://formspree.io/f/xqppvrdy`;e?.addEventListener(`submit`,async i=>{if(i.preventDefault(),!e.reportValidity()||!t||!n)return;if(r.includes(`YOUR_FORM_ID`)){n.textContent=`お問い合わせフォームの設定がまだ完了していません。`,n.dataset.type=`error`;return}let a=new FormData(e);if(a.get(`_gotcha`))n.textContent=`送信できませんでした。`,n.dataset.type=`error`;else{t.disabled=!0,t.textContent=`送信しています...`,n.textContent=``,n.dataset.type=``;try{if(!(await fetch(r,{method:`POST`,body:a,headers:{Accept:`application/json`}})).ok)throw Error(`送信に失敗しました`);e.reset(),n.textContent=`お問い合わせを送信しました。ありがとうございます！`,n.dataset.type=`success`}catch(e){console.error(`Contact form error:`,e),n.textContent=`送信に失敗しました。通信環境を確認して、もう一度お試しください。`,n.dataset.type=`error`}finally{t.disabled=!1,t.innerHTML=`お問い合わせを送信する <span aria-hidden=\"true\">→</span>`}}});"],["/src/pages/index.astro?astro&type=script&index=0&lang.ts","var e=document.querySelectorAll(`.article-tab`),t=document.querySelectorAll(`[data-panel]`),n=document.querySelectorAll(`[data-more]`);e.forEach(r=>{r.addEventListener(`click`,()=>{let i=r.dataset.tab;e.forEach(e=>{let t=e===r;e.classList.toggle(`active`,t),e.setAttribute(`aria-selected`,String(t))}),t.forEach(e=>{e.hidden=e.dataset.panel!==i}),n.forEach(e=>{e.hidden=e.dataset.more!==i})})});"],["/src/pages/help/index.astro?astro&type=script&index=0&lang.ts","var e=document.querySelector(`#help-search-input`),t=[...document.querySelectorAll(`.help-faq-item`)],n=[...document.querySelectorAll(`[data-category-button]`)],r=document.querySelector(`#help-reset`),i=document.querySelector(`#help-active-filter`),a=document.querySelector(`#help-no-results`),o=document.querySelector(`#help-result-count`),s=`all`,c={all:`すべてのカテゴリー`,account:`アカウント`,email:`メール認証`,profile:`プロフィール`,blog:`ブログ`,likes:`いいね`,site:`サイト機能`,security:`セキュリティ`,trouble:`トラブル`,error:`エラーコード`};function l(){let n=e.value.trim().toLowerCase(),r=0;t.forEach(e=>{let t=s===`all`||e.dataset.category===s,i=e.textContent.toLowerCase().includes(n),a=t&&i;e.hidden=!a,a&&r++}),i.textContent=c[s],a.hidden=r!==0,o.textContent=`${r}件の質問`}e.addEventListener(`input`,l),n.forEach(e=>{e.addEventListener(`click`,()=>{s=e.dataset.categoryButton,n.forEach(t=>{let n=t===e;t.classList.toggle(`is-active`,n),t.setAttribute(`aria-pressed`,String(n))}),l(),document.querySelector(`#help-faq`).scrollIntoView({behavior:`smooth`,block:`start`})})}),r.addEventListener(`click`,()=>{s=`all`,e.value=``,n.forEach(e=>{e.classList.remove(`is-active`),e.setAttribute(`aria-pressed`,`false`)}),l()}),l();"],["/src/pages/news.astro?astro&type=script&index=0&lang.ts","var e=document.querySelector(`#news-category`),t=document.querySelector(`#news-month`),n=document.querySelector(`#news-search`),r=document.querySelector(`#news-reset`),i=document.querySelector(`#news-result`),a=document.querySelector(`#news-empty`),o=Array.from(document.querySelectorAll(`.news-card`));function s(e){return typeof e==`string`?e:``}function c(){let r=s(e?.value)||`all`,c=s(t?.value)||`all`,l=s(n?.value).trim().toLowerCase(),u=0;o.forEach(e=>{let t=s(e.dataset.category),n=s(e.dataset.month),i=s(e.dataset.search).toLowerCase(),a=r===`all`||t===r,o=c===`all`||n===c,d=i.includes(l),f=a&&o&&d;e.hidden=!f,f&&u++}),i&&(i.textContent=`${u} 件 / 全 ${o.length} 件`),a&&(a.hidden=u!==0)}e?.addEventListener(`change`,c),t?.addEventListener(`change`,c),n?.addEventListener(`input`,c),r?.addEventListener(`click`,()=>{e&&(e.value=`all`),t&&(t.value=`all`),n&&(n.value=``),c()}),c();"]],"assets":["/404.html","/418/index.html","/_astro/BaseLayout.astro_astro_type_script_index_0_lang.CuF21b0C.js","/_astro/BaseLayout.tog3k87m.css","/_astro/LikeButton.astro_astro_type_script_index_0_lang.DLyqNtSM.js","/_astro/SiteSearch.Bc7TGFWW.js","/_astro/abap.08VXUWAP.js","/_astro/about.O3jK_DFO.css","/_astro/apex.BWPQTe0t.js","/_astro/auth.CSTgaLly.js","/_astro/azcli.Bc_sGQ0U.js","/_astro/bat.i0X4ZdIN.js","/_astro/bicep.B5-_aFwp.js","/_astro/blog.C8fVMKg2.js","/_astro/callback.astro_astro_type_script_index_0_lang.gfpTKMkp.js","/_astro/cameligo.DMUM7wLl.js","/_astro/characters.BM_zzFWJ.css","/_astro/client.BlFhUUlP.js","/_astro/clojure.Cm7r79vr.js","/_astro/codicon.MIjLT6Vj.ttf","/_astro/coffee.Ba7i2nA0.js","/_astro/cpp.C7h46wYY.js","/_astro/csharp.BKxtCVv1.js","/_astro/csp.bTuwJoIa.js","/_astro/css.DIMkf-bt.js","/_astro/css.worker-nWQAViWU.js","/_astro/cssMode.BZFZHEtg.js","/_astro/cypher.CVaqCwHa.js","/_astro/dart.onAF5SnQ.js","/_astro/dockerfile.DZFCIeNp.js","/_astro/ecl.94qehhXe.js","/_astro/editor.worker-9yALF1G_.js","/_astro/elixir.DLKbichz.js","/_astro/episode-1.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/_astro/episode-2.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/_astro/episode-3.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/_astro/episode-4.astro_astro_type_script_index_0_lang.Bk9yGqNw.js","/_astro/farce.I3kQta8D.js","/_astro/farce.astro_astro_type_script_index_0_lang.DOFsl2KF.js","/_astro/flow9.C5_-GSwl.js","/_astro/freemarker2.CvG1LhzJ.js","/_astro/fsharp.C8Ef5oNN.js","/_astro/go.C-y9NEjX.js","/_astro/graphql.fmXr3nnJ.js","/_astro/handlebars.DPU4f0VU.js","/_astro/hcl.CpzslTdj.js","/_astro/html.B1z_5KE-.js","/_astro/html.worker-D63v4V74.js","/_astro/htmlMode.CZtwDJiK.js","/_astro/index.6HdVVfQo.css","/_astro/index.6Vcd6Gwo.css","/_astro/index.B8vz_HuH.css","/_astro/index.BLHu00wj.css","/_astro/index.BinwtzzT.css","/_astro/index.BlBJ7OnE.css","/_astro/index.CjfJUKw3.css","/_astro/index.D5Au2g3i.css","/_astro/index.DFfDMOCO.css","/_astro/index.DcB42VRD.css","/_astro/index.DdTJ5k19.css","/_astro/index.DgKLmWq4.css","/_astro/index.DqfnG_Yc.css","/_astro/index.JrOyv1dW.css","/_astro/index.astro_astro_type_script_index_0_lang.BW_rzic-.js","/_astro/index.astro_astro_type_script_index_0_lang.Beh4oOz4.js","/_astro/index.astro_astro_type_script_index_0_lang.D0qmNQRc.js","/_astro/index.astro_astro_type_script_index_0_lang.DGauiDGH.js","/_astro/index.astro_astro_type_script_index_0_lang.DQunCSJi.js","/_astro/index.astro_astro_type_script_index_0_lang.FZqyM65R.js","/_astro/index.astro_astro_type_script_index_0_lang.N521npq-.js","/_astro/index.astro_astro_type_script_index_0_lang.WNjWjbb3.js","/_astro/index.astro_astro_type_script_index_0_lang.Z2PpVswa.js","/_astro/index.astro_astro_type_script_index_0_lang.oxAnL7O8.js","/_astro/index.wT9-Das_.css","/_astro/ini.rItnaP01.js","/_astro/java.BEtHBSE6.js","/_astro/javascript.C9oQqiWy.js","/_astro/json.worker-DiHcrKWG.js","/_astro/jsonMode.BISBnqqk.js","/_astro/julia.Bri6UV-V.js","/_astro/kotlin.BOotOW0E.js","/_astro/less.B9JPFI3C.js","/_astro/lexon.CfSJPG6W.js","/_astro/likes.astro_astro_type_script_index_0_lang.BMT7ds78.js","/_astro/liquid.hL3zx0wX.js","/_astro/login.DFF9xqsZ.css","/_astro/login.astro_astro_type_script_index_0_lang.BvGbcEzf.js","/_astro/lspLanguageFeatures.D89zBYuC.js","/_astro/lua.CsQS60Ue.js","/_astro/m3.D-oSqn_W.js","/_astro/markdown.Cimd5fb3.js","/_astro/mdx.BNJFrUzo.js","/_astro/mips.CIPQ_RoX.js","/_astro/msdax.DauUninz.js","/_astro/mysql.SOo6toE5.js","/_astro/objective-c.FvmIjYaQ.js","/_astro/pascal.DrH0SRf2.js","/_astro/pascaligo.D-ptJ9y-.js","/_astro/perl.oz_6vUea.js","/_astro/pgsql.DTj74zXo.js","/_astro/php.nr791fC2.js","/_astro/pla.CopQ2nXW.js","/_astro/postiats.43DmfD33.js","/_astro/powerquery.D3hlyOfw.js","/_astro/powershell.DmHpPYUd.js","/_astro/profile.astro_astro_type_script_index_0_lang.BvGbcEzf.js","/_astro/profile.astro_astro_type_script_index_0_lang.pTPj-nzL.js","/_astro/protobuf.C531GsRP.js","/_astro/pug.Z5eAx3Zn.js","/_astro/python.BOlEi-1O.js","/_astro/qsharp.DkqhCAOL.js","/_astro/r.BwWrilGY.js","/_astro/razor.CZAhqxUu.js","/_astro/react.-ZIcGxJ0.js","/_astro/redis.ClamHrr6.js","/_astro/redshift.DT7zqm-g.js","/_astro/regex-worker-CvoUmYLy.js","/_astro/restructuredtext.BYgofb2h.js","/_astro/rolldown-runtime.Dl_DZoUm.js","/_astro/ruby.DezsRK8O.js","/_astro/rust.DdL9SqIa.js","/_astro/sb.CcwsVR0C.js","/_astro/scala.DHpiXF5c.js","/_astro/scheme.BeGwcela.js","/_astro/scss.gp-XZpBa.js","/_astro/search.Zjmhde2B.css","/_astro/settings.Bw3ERpYe.css","/_astro/settings.astro_astro_type_script_index_0_lang.D-gOWTJZ.js","/_astro/shell.CC2rA5mh.js","/_astro/solidity.BEEn4gHE.js","/_astro/sophia.CRfGWb83.js","/_astro/sparql.D_Lu-MrJ.js","/_astro/sql.NEE52Syq.js","/_astro/st.DbInun42.js","/_astro/supabase.CtE0XoIj.js","/_astro/swift.Bxkupp3x.js","/_astro/systemverilog.Bz4Y3fRF.js","/_astro/tcl.DISqw1ZD.js","/_astro/ts.worker-6C4636xT.js","/_astro/tsMode.DkHFFqbQ.js","/_astro/twig.De2hgUGE.js","/_astro/typescript.DCx7kBNK.js","/_astro/typespec.B8J7ngcE.js","/_astro/vb.DV3o63ZY.js","/_astro/wgsl.DpFanUEy.js","/_astro/workers.BRlitPeI.js","/_astro/xml.CNxizOEu.js","/_astro/yaml.Dn7T9o-U.js","/about/index.html","/account/index.html","/account/profile/index.html","/account/settings/index.html","/auth/callback/index.html","/blog/index.html","/blogs/index.html","/bug-report/index.html","/characters/404Jaku.svg","/characters/Jaku.svg","/characters/aoi.svg","/characters/deleted-user.svg","/characters/favicon.ico","/characters/index.html","/characters/kokotu.svg","/characters/mie.svg","/characters/upunushi.svg","/characters/usa.svg","/contact/index.html","/farce/episode-1/bousou.webp","/farce/episode-1/delete.webp","/farce/episode-1/kaiwa.webp","/farce/episode-1/kokotunatu.webp","/farce/episode-1/natujaku.webp","/farce/episode-1/zetuboujaku.webp","/farce/episode-2/call.jpg","/farce/episode-3/aoi.png","/farce/episode-3/aseriaoi.png","/farce/episode-3/egaoaoi.png","/farce/episode-3/ikariJaku.jpg","/farce/episode-3/nayamiaoi.png","/farce/episode-3/okoruaoi.png","/farce/episode-3/searchjaku.jpg","/farce/episode-3/tereruaoi.png","/farce/episode-3/zetuboujaku.png","/farce/episode-4/Jakutubusu.png","/farce/episode-4/aoi.png","/farce/episode-4/aseriaoi.png","/farce/episode-4/egaoaoi.png","/farce/episode-4/nayamiaoi.png","/farce/episode-4/okoruaoi.png","/farce/episode-4/otikomuaoi.png","/farce/episode-4/tereruaoi.png","/farce/episode-4/zetuboujaku.png","/farce/episode-4/zetubouupunushi.jpg","/farce/episode-5/index.html","/farce/index.html","/google-analytics.js","/help/index.html","/index.html","/likes/index.html","/links/index.html","/login/index.html","/news/index.html","/notifications/index.html","/page-search.js","/privacy/index.html","/profile/index.html","/search/index.html","/terms/index.html"],"buildFormat":"directory","checkOrigin":true,"actionBodySizeLimit":1048576,"serverIslandBodySizeLimit":1048576,"allowedDomains":[],"key":"lcWVPGa0I2jM9vZnxHu/HA1h2nyqZ58KFW09CF5otIg=","image":{},"devToolbar":{"enabled":false,"debugInfoOutput":""},"logLevel":"info","shouldInjectCspMetaTags":false,"absoluteServerDir":"file:///C:/Users/souta/Desktop/jaku-site/.vercel/output/server/"}, void 0, import.meta.url);
var manifestRoutes = _manifest.routes;
var manifest = Object.assign(_manifest, {
	renderers,
	actions: () => import("./chunks/noop-entrypoint_CxXy0p4B.mjs"),
	middleware: () => import("./virtual_astro_middleware.mjs"),
	sessionDriver: () => import("./chunks/_virtual_astro_session-driver_BWWe3pKI.mjs"),
	serverIslandMappings: () => import("./chunks/_virtual_astro_server-island-manifest_BhTW5IeR.mjs"),
	routes: manifestRoutes,
	pageMap
});
/**
* The ambient manifest: the explicitly registered one, else the virtual
* module's. Throws lazily when neither is available, so merely importing a
* module that uses this never fails — only actually handling a request does.
*/
function getAmbientManifest() {
	const manifest$1 = manifest;
	if (!manifest$1) throw new AstroError(NoManifestAvailable);
	return manifest$1;
}
// node_modules/astro/dist/core/app/render-options.js
/**
* Symbol used to attach `ResolvedRenderOptions` to a `Request` object so
* that they can flow through the `FetchHandler` signature (which only takes
* a request) into the request handler chain. This is an internal implementation
* detail between `BaseApp` and the default handler pipeline.
*/
var renderOptionsSymbol = Symbol.for("astro.renderOptions");
/**
* Reads `ResolvedRenderOptions` that were attached to a request via
* `renderOptionsSymbol`. Returns `undefined` if no options are attached.
*/
function getRenderOptions(request) {
	return Reflect.get(request, renderOptionsSymbol);
}
/**
* Attaches `ResolvedRenderOptions` to a request via `renderOptionsSymbol` so
* that downstream handlers can read them.
*/
function setRenderOptions(request, options) {
	Reflect.set(request, renderOptionsSymbol, options);
}
// node_modules/astro/dist/core/app/origin-check.js
/**
* Content types that can be passed when sending a request via a form
*
* https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/enctype
* @private
*/
var FORM_CONTENT_TYPES = [
	"application/x-www-form-urlencoded",
	"multipart/form-data",
	"text/plain"
];
var SAFE_METHODS = [
	"GET",
	"HEAD",
	"OPTIONS"
];
/**
* Determines whether a request should be rejected because it is a cross-site
* submission for a route rendered on demand.
*
* This encapsulates the shared logic used by both the origin-check middleware
* and the Astro Actions dispatch, so the check is applied consistently
* regardless of where the request is handled.
*
* @private
*/
function isForbiddenCrossOriginRequest(request, url, isPrerendered) {
	if (isPrerendered) return false;
	if (SAFE_METHODS.includes(request.method)) return false;
	const contentType = request.headers.get("content-type");
	if (contentType && !hasFormLikeHeader(contentType)) return false;
	switch (request.headers.get("sec-fetch-site")) {
		case "":
		case null: break;
		case "same-origin":
		case "none": return false;
		default: return true;
	}
	const origin = request.headers.get("origin");
	if (!origin) return false;
	return origin !== url.origin;
}
/**
* Builds the 403 response returned when a cross-site submission is rejected.
*
* @private
*/
function createCrossOriginForbiddenResponse(request) {
	return new Response(`Cross-site ${request.method} form submissions are forbidden`, { status: 403 });
}
/**
* Returns middleware that rejects cross-origin form submissions.
*
* @private
*/
function createOriginCheckMiddleware() {
	return defineMiddleware((context, next) => {
		const { request, url, isPrerendered } = context;
		if (isForbiddenCrossOriginRequest(request, url, isPrerendered)) return createCrossOriginForbiddenResponse(request);
		return next();
	});
}
function hasFormLikeHeader(contentType) {
	if (contentType) {
		for (const FORM_CONTENT_TYPE of FORM_CONTENT_TYPES) if (contentType.toLowerCase().includes(FORM_CONTENT_TYPE)) return true;
	}
	return false;
}
// node_modules/astro/dist/core/fetch/features.js
/**
* Bit flags for features that handler functions register as "used" when a
* custom `src/fetch.ts` fetch handler is in play. After the first request
* (dev) or at runtime (prod SSR), we compare against the manifest to warn
* about features the user configured but forgot to include in their custom
* fetch handler.
*/
var FetchFeatures = {
	redirects: 1,
	sessions: 2,
	actions: 4,
	middleware: 8,
	i18n: 16,
	cache: 32
};
/** All feature bits ORed together. Keep next to `FetchFeatures` so
*  new flags are hard to forget. */
var ALL_FETCH_FEATURES = FetchFeatures.redirects | FetchFeatures.sessions | FetchFeatures.actions | FetchFeatures.middleware | FetchFeatures.i18n | FetchFeatures.cache;
var usedFeatures = /* @__PURE__ */ new WeakMap();
/** ORs a feature bit into the manifest's used-features bitmask. */
function markFeatureUsed(manifest, feature) {
	const entry = usedFeatures.get(manifest);
	if (entry) entry.bits |= feature;
	else usedFeatures.set(manifest, { bits: feature });
}
/** The used-features bitmask for a manifest; `0` when nothing was marked. */
function getUsedFeatures(manifest) {
	return usedFeatures.get(manifest)?.bits ?? 0;
}
// node_modules/astro/dist/core/routing/invalid-encoding.js
/**
* Returns an empty `400 Bad Request` response when the request path was
* encoded too many times to fully decode, or is not valid percent-encoded
* UTF-8 (`state.invalidEncoding`), or `undefined` otherwise.
*
* Every entry point that routes the request or runs middleware calls this
* first, so composable pipelines reject the request the same way
* `handleRequest` does regardless of which handlers they include.
*/
function rejectInvalidEncoding(state) {
	if (state.invalidEncoding) return new Response(null, {
		status: 400,
		statusText: "Bad Request"
	});
}
// node_modules/astro/dist/actions/consts.js
var ACTION_QUERY_PARAMS = {
	actionName: "_action",
	actionPayload: "_astroActionPayload"
};
// node_modules/astro/dist/actions/runtime/client.js
var codeToStatusMap = {
	BAD_REQUEST: 400,
	UNAUTHORIZED: 401,
	PAYMENT_REQUIRED: 402,
	FORBIDDEN: 403,
	NOT_FOUND: 404,
	METHOD_NOT_ALLOWED: 405,
	NOT_ACCEPTABLE: 406,
	PROXY_AUTHENTICATION_REQUIRED: 407,
	REQUEST_TIMEOUT: 408,
	CONFLICT: 409,
	GONE: 410,
	LENGTH_REQUIRED: 411,
	PRECONDITION_FAILED: 412,
	CONTENT_TOO_LARGE: 413,
	URI_TOO_LONG: 414,
	UNSUPPORTED_MEDIA_TYPE: 415,
	RANGE_NOT_SATISFIABLE: 416,
	EXPECTATION_FAILED: 417,
	MISDIRECTED_REQUEST: 421,
	UNPROCESSABLE_CONTENT: 422,
	LOCKED: 423,
	FAILED_DEPENDENCY: 424,
	TOO_EARLY: 425,
	UPGRADE_REQUIRED: 426,
	PRECONDITION_REQUIRED: 428,
	TOO_MANY_REQUESTS: 429,
	REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
	UNAVAILABLE_FOR_LEGAL_REASONS: 451,
	INTERNAL_SERVER_ERROR: 500,
	NOT_IMPLEMENTED: 501,
	BAD_GATEWAY: 502,
	SERVICE_UNAVAILABLE: 503,
	GATEWAY_TIMEOUT: 504,
	HTTP_VERSION_NOT_SUPPORTED: 505,
	VARIANT_ALSO_NEGOTIATES: 506,
	INSUFFICIENT_STORAGE: 507,
	LOOP_DETECTED: 508,
	NETWORK_AUTHENTICATION_REQUIRED: 511
};
var statusToCodeMap = Object.fromEntries(Object.entries(codeToStatusMap).map(([key, value]) => [value, key]));
var ActionError = class ActionError extends Error {
	type = "AstroActionError";
	code = "INTERNAL_SERVER_ERROR";
	status = 500;
	constructor(params) {
		super(params.message);
		this.code = params.code;
		this.status = ActionError.codeToStatus(params.code);
		if (params.stack) this.stack = params.stack;
	}
	static codeToStatus(code) {
		return codeToStatusMap[code];
	}
	static statusToCode(status) {
		return statusToCodeMap[status] ?? "INTERNAL_SERVER_ERROR";
	}
	static fromJson(body) {
		if (isInputError(body)) return new ActionInputError(body.issues);
		if (isActionError(body)) return new ActionError(body);
		return new ActionError({ code: "INTERNAL_SERVER_ERROR" });
	}
};
function isActionError(error) {
	return typeof error === "object" && error != null && "type" in error && error.type === "AstroActionError";
}
function isInputError(error) {
	return typeof error === "object" && error != null && "type" in error && error.type === "AstroActionInputError" && "issues" in error && Array.isArray(error.issues);
}
var ActionInputError = class extends ActionError {
	type = "AstroActionInputError";
	issues;
	fields;
	constructor(issues) {
		super({
			message: `Failed to validate: ${JSON.stringify(issues, null, 2)}`,
			code: "BAD_REQUEST"
		});
		this.issues = issues;
		this.fields = {};
		for (const issue of issues) if (issue.path.length > 0) {
			const key = issue.path[0].toString();
			this.fields[key] ??= [];
			this.fields[key]?.push(issue.message);
		}
	}
};
function deserializeActionResult(res) {
	if (res.type === "error") {
		let json;
		try {
			json = JSON.parse(res.body);
		} catch {
			return {
				data: void 0,
				error: new ActionError({
					message: res.body,
					code: "INTERNAL_SERVER_ERROR"
				})
			};
		}
		if (Object.assign({
			"ASSETS_PREFIX": void 0,
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"PUBLIC_RECAPTCHA_SITE_KEY": "6LcAikcuAAAAAK-RHT1EHsE6YEUdOygtv6otFwJE",
			"PUBLIC_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_KWDlsrZnJKH-suGqlHGZ3A_SPEIw60g",
			"PUBLIC_SUPABASE_URL": "https://zrebnrelnijtkxbsnlny.supabase.co",
			"PUBLIC_TURNSTILE_SITE_KEY": "0x4AAAAAAGeLwXaSgo_dozHg",
			"SITE": "https://jaku.runs-at.dev",
			"SSR": true
		}, {
			OS: "Windows_NT",
			Path: "C:\\Users\\souta\\Desktop\\jaku-site\\node_modules\\.bin;C:\\Users\\souta\\Desktop\\node_modules\\.bin;C:\\Users\\souta\\node_modules\\.bin;C:\\Users\\node_modules\\.bin;C:\\node_modules\\.bin;C:\\Program Files\\nodejs\\node_modules\\npm\\node_modules\\@npmcli\\run-script\\lib\\node-gyp-bin;C:\\WINDOWS\\system32;C:\\WINDOWS;C:\\WINDOWS\\System32\\Wbem;C:\\WINDOWS\\System32\\WindowsPowerShell\\v1.0\\;C:\\WINDOWS\\System32\\OpenSSH\\;C:\\Program Files\\nodejs\\;C:\\Program Files\\Git\\cmd;C:\\Program Files\\dotnet\\;C:\\Users\\souta\\.local\\bin;C:\\Users\\souta\\AppData\\Local\\Microsoft\\WindowsApps;C:\\Users\\souta\\AppData\\Local\\Programs\\Microsoft VS Code\\bin;C:\\Users\\souta\\AppData\\Local\\PowerToys\\DSCModules\\;C:\\Users\\souta\\AppData\\Local\\Programs\\Antigravity\\bin;C:\\Users\\souta\\AppData\\Roaming\\npm;C:\\Users\\souta\\AppData\\Local\\Programs\\Microsoft VS Code\\bin\\copilot-shim;c:\\Users\\souta\\.vscode\\extensions\\ms-python.debugpy-2026.6.0-win32-x64\\bundled\\scripts\\noConfigScripts;c:\\Users\\souta\\AppData\\Roaming\\Code\\User\\globalStorage\\github.copilot-chat\\debugCommand;C:\\Users\\souta\\AppData\\Local\\Programs\\Microsoft VS Code\\bin\\copilot-shim"
		})?.PROD) return {
			error: ActionError.fromJson(json),
			data: void 0
		};
		else {
			const error = ActionError.fromJson(json);
			error.stack = actionResultErrorStack.get();
			return {
				error,
				data: void 0
			};
		}
	}
	if (res.type === "empty") return {
		data: void 0,
		error: void 0
	};
	return {
		data: parse(res.body, { URL: (href) => new URL(href) }),
		error: void 0
	};
}
var actionResultErrorStack = (function actionResultErrorStackFn() {
	let errorStack;
	return {
		set(stack) {
			errorStack = stack;
		},
		get() {
			return errorStack;
		}
	};
})();
function getActionQueryString(name) {
	return `?${new URLSearchParams({ [ACTION_QUERY_PARAMS.actionName]: name }).toString()}`;
}
var ENCODED_DOT = "%2E";
/**
* Encodes one key of an action path. Dots are encoded so that a key containing `.` is not
* read as a nested action. This is the only encoding the server accepts for an action path.
*/
function encodeActionPathKey(key) {
	return encodeURIComponent(key).replaceAll(".", ENCODED_DOT);
}
// node_modules/astro/dist/actions/utils.js
function hasActionPayload(locals) {
	return "_actionPayload" in locals;
}
function createGetActionResult(locals) {
	return (actionFn) => {
		if (!hasActionPayload(locals) || actionFn.toString() !== getActionQueryString(locals._actionPayload.actionName)) return;
		return deserializeActionResult(locals._actionPayload.actionResult);
	};
}
function createCallAction(context) {
	return (baseAction, input) => {
		Reflect.set(context, ACTION_API_CONTEXT_SYMBOL, true);
		return baseAction.bind(context)(input);
	};
}
// node_modules/astro/dist/core/cookies/cookies.js
var DELETED_EXPIRATION = /* @__PURE__ */ new Date(0);
var DELETED_VALUE = "deleted";
var responseSentSymbol = Symbol.for("astro.responseSent");
var identity = (value) => value;
var AstroCookie = class {
	value;
	constructor(value) {
		this.value = value;
	}
	json() {
		if (this.value === void 0) throw new Error(`Cannot convert undefined to an object.`);
		return JSON.parse(this.value);
	}
	number() {
		return Number(this.value);
	}
	boolean() {
		if (this.value === "false") return false;
		if (this.value === "0") return false;
		return Boolean(this.value);
	}
};
var AstroCookies = class {
	#request;
	#requestValues;
	#outgoing;
	#consumed;
	#logger;
	constructor(request, logger) {
		this.#request = request;
		this.#requestValues = null;
		this.#outgoing = null;
		this.#consumed = false;
		this.#logger = logger;
	}
	/**
	* Astro.cookies.delete(key) is used to delete a cookie. Using this method will result
	* in a Set-Cookie header added to the response.
	* @param key The cookie to delete
	* @param options Options related to this deletion, such as the path of the cookie.
	*/
	delete(key, options) {
		this.#ensureOutgoingMap().set(key, [
			DELETED_VALUE,
			stringifySetCookie({
				...options,
				name: key,
				value: DELETED_VALUE,
				expires: DELETED_EXPIRATION,
				maxAge: void 0
			}),
			false
		]);
	}
	/**
	* Astro.cookies.get(key) is used to get a cookie value. The cookie value is read from the
	* request. If you have set a cookie via Astro.cookies.set(key, value), the value will be taken
	* from that set call, overriding any values already part of the request.
	* @param key The cookie to get.
	* @returns An object containing the cookie value as well as convenience methods for converting its value.
	*/
	get(key, options = void 0) {
		if (this.#outgoing?.has(key)) {
			let [serializedValue, , isSetValue] = this.#outgoing.get(key);
			if (isSetValue) return new AstroCookie(serializedValue);
			else return;
		}
		const decode = options?.decode ?? decodeURIComponent;
		const values = this.#ensureParsed();
		if (key in values) {
			const value = values[key];
			if (value !== void 0) {
				let decodedValue;
				try {
					decodedValue = decode(value);
				} catch (_error) {
					decodedValue = value;
				}
				return new AstroCookie(decodedValue);
			}
		}
	}
	/**
	* Astro.cookies.has(key) returns a boolean indicating whether this cookie is either
	* part of the initial request or set via Astro.cookies.set(key)
	* @param key The cookie to check for.
	* @param _options This parameter is no longer used.
	* @returns
	*/
	has(key, _options) {
		if (this.#outgoing?.has(key)) {
			let [, , isSetValue] = this.#outgoing.get(key);
			return isSetValue;
		}
		return this.#ensureParsed()[key] !== void 0;
	}
	/**
	* Astro.cookies.set(key, value) is used to set a cookie's value. If provided
	* an object it will be stringified via JSON.stringify(value). Additionally you
	* can provide options customizing how this cookie will be set, such as setting httpOnly
	* in order to prevent the cookie from being read in client-side JavaScript.
	* @param key The name of the cookie to set.
	* @param value A value, either a string or other primitive or an object.
	* @param options Options for the cookie, such as the path and security settings.
	*/
	set(key, value, options) {
		if (this.#consumed) this.#logger.warn("SKIP_FORMAT", "Astro.cookies.set() was called after the cookies had already been sent to the browser.\nThis may have happened if this method was called in an imported component.\nPlease make sure that Astro.cookies.set() is only called in the frontmatter of the main page.");
		let serializedValue;
		if (typeof value === "string") serializedValue = value;
		else {
			let toStringValue = value.toString();
			if (toStringValue === Object.prototype.toString.call(value)) serializedValue = JSON.stringify(value);
			else serializedValue = toStringValue;
		}
		const { encode, ...attributes } = options ?? {};
		this.#ensureOutgoingMap().set(key, [
			serializedValue,
			stringifySetCookie({
				...attributes,
				name: key,
				value: serializedValue
			}, { encode }),
			true
		]);
		if (this.#request[responseSentSymbol]) throw new AstroError({ ...ResponseSentError });
	}
	/**
	* Merges a new AstroCookies instance into the current instance. Any new cookies
	* will be added to the current instance, overwriting any existing cookies with the same name.
	*/
	merge(cookies) {
		const outgoing = cookies.#outgoing;
		if (outgoing) for (const [key, value] of outgoing) this.#ensureOutgoingMap().set(key, value);
	}
	/**
	* Astro.cookies.header() returns an iterator for the cookies that have previously
	* been set by either Astro.cookies.set() or Astro.cookies.delete().
	* This method is primarily used by adapters to set the header on outgoing responses.
	* @returns
	*/
	*headers() {
		if (this.#outgoing == null) return;
		for (const [, value] of this.#outgoing) yield value[1];
	}
	/**
	* Marks the cookies as consumed and returns the header values.
	* After consumption, any subsequent `set()` calls will warn.
	*/
	consume() {
		this.#consumed = true;
		return this.headers();
	}
	/**
	* @deprecated Use the instance method `cookies.consume()` instead.
	* Kept for backward compatibility with adapters.
	*/
	static consume(cookies) {
		return cookies.consume();
	}
	#ensureParsed() {
		if (!this.#requestValues) this.#parse();
		if (!this.#requestValues) this.#requestValues = Object.create(null);
		return this.#requestValues;
	}
	#ensureOutgoingMap() {
		if (!this.#outgoing) this.#outgoing = /* @__PURE__ */ new Map();
		return this.#outgoing;
	}
	#parse() {
		const raw = this.#request.headers.get("cookie");
		if (!raw) return;
		this.#requestValues = parseCookie(raw, { decode: identity });
	}
};
// node_modules/astro/dist/core/cookies/response.js
var astroCookiesSymbol = Symbol.for("astro.cookies");
function attachCookiesToResponse(response, cookies) {
	Reflect.set(response, astroCookiesSymbol, cookies);
}
function getCookiesFromResponse(response) {
	let cookies = Reflect.get(response, astroCookiesSymbol);
	if (cookies != null) return cookies;
	else return;
}
function* getSetCookiesFromResponse(response) {
	const cookies = getCookiesFromResponse(response);
	if (!cookies) return [];
	for (const headerValue of cookies.consume()) yield headerValue;
	return [];
}
// node_modules/astro/dist/core/routing/pattern.js
function getPattern(segments, base, addTrailingSlash) {
	const pathname = segments.map((segment) => {
		if (segment.length === 1 && segment[0].spread) return "(?:\\/(.*?))?";
		else return "\\/" + segment.map((part) => {
			if (part.spread) return "(.*?)";
			else if (part.dynamic) return "([^/]+?)";
			else return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		}).join("");
	}).join("");
	const trailing = addTrailingSlash && segments.length ? getTrailingSlashPattern(addTrailingSlash) : "$";
	let initial = "\\/";
	if (addTrailingSlash === "never" && base !== "/" && pathname !== "") initial = "";
	return new RegExp(`^${pathname || initial}${trailing}`);
}
function getTrailingSlashPattern(addTrailingSlash) {
	if (addTrailingSlash === "always") return "\\/$";
	if (addTrailingSlash === "never") return "$";
	return "\\/?$";
}
// node_modules/@astrojs/runtime/dist/internal/core/render/slots.js
function getFunctionExpression(slot) {
	if (!slot) return;
	const expressions = slot?.expressions?.filter((e) => isRenderInstruction(e) === false || isRenderTemplateResult(e));
	if (expressions?.length !== 1) return;
	const expression = expressions[0];
	if (isRenderTemplateResult(expression)) return getFunctionExpression(expression);
	return expression;
}
var Slots = class {
	#result;
	#slots;
	#logger;
	constructor(result, slots, logger) {
		this.#result = result;
		this.#slots = slots;
		this.#logger = logger;
		if (slots) for (const key of Object.keys(slots)) {
			if (this[key] !== void 0) throw new AstroError({
				...ReservedSlotName,
				message: ReservedSlotName.message(key)
			});
			Object.defineProperty(this, key, {
				get() {
					return true;
				},
				enumerable: true
			});
		}
	}
	has(name) {
		if (!this.#slots) return false;
		return Boolean(this.#slots[name]);
	}
	async render(name, args = []) {
		if (!this.#slots || !this.has(name)) return;
		const result = this.#result;
		if (!Array.isArray(args)) this.#logger.warn(null, `Expected second parameter to be an array, received a ${typeof args}. If you're trying to pass an array as a single argument and getting unexpected results, make sure you're passing your array as an item of an array. Ex: Astro.slots.render('default', [["Hello", "World"]])`);
		else if (args.length > 0) {
			const slotValue = this.#slots[name];
			const component = typeof slotValue === "function" ? await slotValue(result) : await slotValue;
			const expression = getFunctionExpression(component);
			if (expression) {
				const slot = async () => typeof expression === "function" ? expression(...args) : expression;
				return await renderSlotToString(result, slot).then((res) => {
					return res;
				});
			}
			if (typeof component === "function") return await renderJSX(result, component(...args)).then((res) => res instanceof SlotString ? chunkToString(result, res) : res != null ? String(res) : res);
		}
		const content = await renderSlotToString(result, this.#slots[name]);
		return chunkToString(result, content);
	}
};
// node_modules/astro/dist/core/csp/runtime.js
/**
* `existingDirective` is something like `img-src 'self'`. Same as `newDirective`.
*
* Returns `undefined` if no directive has been deduped
* @param existingDirective
* @param newDirective
*/
function deduplicateDirectiveValues(existingDirective, newDirective) {
	const [directiveName, ...existingValues] = existingDirective.split(/\s+/).filter(Boolean);
	const [newDirectiveName, ...newValues] = newDirective.split(/\s+/).filter(Boolean);
	if (directiveName !== newDirectiveName) return;
	return `${directiveName} ${Array.from(/* @__PURE__ */ new Set([...existingValues, ...newValues])).join(" ")}`;
}
function pushDirective(directives, newDirective) {
	if (directives.length === 0) return [newDirective];
	const finalDirectives = [];
	let matched = false;
	for (const directive of directives) {
		if (matched) {
			finalDirectives.push(directive);
			continue;
		}
		const result = deduplicateDirectiveValues(directive, newDirective);
		if (result) {
			finalDirectives.push(result);
			matched = true;
		} else finalDirectives.push(directive);
	}
	if (!matched) finalDirectives.push(newDirective);
	return finalDirectives;
}
// node_modules/astro/dist/i18n/fallback.js
/**
* Compute fallback route for failed responses.
* Pure function - no APIContext, no Response objects, no URL objects.
*
* This function determines whether a failed request should be redirected or rewritten
* to a fallback locale based on the i18n configuration.
*/
function computeFallbackRoute(options) {
	const { pathname, responseStatus, fallback, fallbackType, locales, defaultLocale, strategy } = options;
	if (responseStatus !== 404) return { type: "none" };
	if (!fallback || Object.keys(fallback).length === 0) return { type: "none" };
	const segments = pathname.split("/");
	const urlLocale = segments.find((segment) => {
		for (const locale of locales) if (typeof locale === "string") {
			if (locale === segment) return true;
		} else if (locale.path === segment) return true;
		return false;
	});
	if (!urlLocale) return { type: "none" };
	if (!Object.keys(fallback).includes(urlLocale)) return { type: "none" };
	const pathFallbackLocale = fallback[urlLocale];
	const localeIndex = segments.indexOf(urlLocale);
	let newPathname;
	if (pathFallbackLocale === defaultLocale && strategy === "pathname-prefix-other-locales") {
		segments.splice(localeIndex, 1);
		newPathname = segments.join("/") || "/";
	} else {
		segments[localeIndex] = pathFallbackLocale;
		newPathname = segments.join("/");
	}
	return {
		type: fallbackType,
		pathname: newPathname
	};
}
// node_modules/astro/dist/i18n/router.js
/**
* Router for i18n routing strategy decisions.
* Determines whether to continue, redirect, or return 404 based on pathname and locale.
*
* This is a pure class that returns decision objects (not HTTP Responses).
* The middleware layer is responsible for converting decisions to HTTP responses.
*/
var I18nRouter = class {
	#strategy;
	#defaultLocale;
	#locales;
	#base;
	#serverIslandRoutePrefix;
	#domains;
	constructor(options) {
		this.#strategy = options.strategy;
		this.#defaultLocale = options.defaultLocale;
		this.#locales = options.locales;
		this.#base = options.base === "/" ? "/" : removeTrailingForwardSlash(options.base || "");
		this.#serverIslandRoutePrefix = `${this.#base === "/" ? "" : this.#base}${options.serverIslandRoutePrefix ?? "/_server-islands/"}`;
		this.#domains = options.domains;
	}
	/**
	* Evaluate routing strategy for a pathname.
	* Returns decision object (not HTTP Response).
	*/
	match(pathname, context) {
		if (this.shouldSkipProcessing(pathname, context)) return { type: "continue" };
		switch (this.#strategy) {
			case "manual": return { type: "continue" };
			case "pathname-prefix-always": return this.matchPrefixAlways(pathname, context);
			case "domains-prefix-always":
				if (this.localeHasntDomain(context.currentLocale, context.currentDomain)) return { type: "continue" };
				return this.matchPrefixAlways(pathname, context);
			case "pathname-prefix-other-locales": return this.matchPrefixOtherLocales(pathname, context);
			case "domains-prefix-other-locales":
				if (this.localeHasntDomain(context.currentLocale, context.currentDomain)) return { type: "continue" };
				return this.matchPrefixOtherLocales(pathname, context);
			case "pathname-prefix-always-no-redirect": return this.matchPrefixAlwaysNoRedirect(pathname, context);
			case "domains-prefix-always-no-redirect":
				if (this.localeHasntDomain(context.currentLocale, context.currentDomain)) return { type: "continue" };
				return this.matchPrefixAlwaysNoRedirect(pathname, context);
			default: return { type: "continue" };
		}
	}
	/**
	* Check if i18n processing should be skipped for this request
	*/
	shouldSkipProcessing(pathname, context) {
		for (const page of STATUS_CODE_PAGES) if (pathname.includes(page)) return true;
		if (pathname.startsWith(this.#serverIslandRoutePrefix)) return true;
		if (context.isReroute) return true;
		if (context.routeType && context.routeType !== "page" && context.routeType !== "fallback") return true;
		return false;
	}
	/**
	* Strategy: pathname-prefix-always
	* All locales must have a prefix, including the default locale.
	*/
	matchPrefixAlways(pathname, context) {
		if (pathname === this.#base + "/" || pathname === this.#base) return {
			type: "redirect",
			location: `${this.#base === "/" ? "" : this.#base}/${this.#defaultLocale}`
		};
		if (!context.allowUnprefixedPath && !pathHasLocale(pathname, this.#locales)) return { type: "notFound" };
		return { type: "continue" };
	}
	/**
	* Strategy: pathname-prefix-other-locales
	* Default locale has no prefix, other locales must have a prefix.
	*/
	matchPrefixOtherLocales(pathname, _context) {
		let pathnameContainsDefaultLocale = false;
		for (const segment of pathname.split("/")) if (normalizeTheLocale(segment) === normalizeTheLocale(this.#defaultLocale)) {
			pathnameContainsDefaultLocale = true;
			break;
		}
		if (pathnameContainsDefaultLocale) return {
			type: "notFound",
			location: pathname.replace(`/${this.#defaultLocale}`, "")
		};
		return { type: "continue" };
	}
	/**
	* Strategy: pathname-prefix-always-no-redirect
	* Like prefix-always but allows root to serve instead of redirecting
	*/
	matchPrefixAlwaysNoRedirect(pathname, context) {
		if (pathname === this.#base + "/" || pathname === this.#base) return { type: "continue" };
		if (!context.allowUnprefixedPath && !pathHasLocale(pathname, this.#locales)) return { type: "notFound" };
		return { type: "continue" };
	}
	/**
	* Check if the current locale doesn't belong to the configured domain.
	* Used for domain-based routing strategies.
	*/
	localeHasntDomain(currentLocale, currentDomain) {
		if (!this.#domains || !currentDomain) return false;
		if (!currentLocale) return false;
		const localesForDomain = this.#domains[currentDomain];
		if (!localesForDomain) return true;
		return !localesForDomain.includes(currentLocale);
	}
};
// node_modules/astro/dist/core/i18n/handler.js
/**
* Pure compile from explicit values — used by `astro:i18n`'s manual-mode
* middleware wrapper (`src/i18n/middleware.ts`), which receives the values as
* arguments rather than reading a manifest.
*/
function compileI18n(i18n, base, trailingSlash, format, serverIslandRoutePrefix) {
	return {
		config: i18n,
		base,
		trailingSlash,
		format,
		router: new I18nRouter({
			strategy: i18n.strategy,
			defaultLocale: i18n.defaultLocale,
			locales: i18n.locales,
			base,
			serverIslandRoutePrefix,
			domains: i18n.domainLookupTable ? Object.keys(i18n.domainLookupTable).reduce((acc, domain) => {
				const locale = i18n.domainLookupTable[domain];
				if (!acc[domain]) acc[domain] = [];
				acc[domain].push(locale);
				return acc;
			}, {}) : void 0
		})
	};
}
var i18nMemo = createManifestMemo((manifest) => {
	const config = manifest.i18n;
	return config && config.strategy !== "manual" ? compileI18n(config, manifest.base, manifest.trailingSlash, manifest.buildFormat, manifest.serverIslandRoutePrefix) : null;
});
/**
* The compiled i18n post-processor for a manifest, or `null` when i18n is
* unset or the routing strategy is `manual`.
*/
function getI18n(manifest) {
	return i18nMemo.get(manifest);
}
/**
* Post-processes a rendered `Response` against the compiled i18n
* configuration, as an explicit step in `handleRequest` after the middleware
* chain returns. The manual-strategy public API (`astro:i18n.middleware(...)`)
* wraps this in a middleware-shaped closure.
*/
async function finalizeI18n(compiled, state, response) {
	markFeatureUsed(state.manifest, FetchFeatures.i18n);
	const i18n = compiled.config;
	if (state.skipErrorReroute && typeof i18n.fallback === "undefined") return response;
	if (state.responseRouteType !== "page" && state.responseRouteType !== "fallback") return response;
	const url = state.url;
	const currentLocale = state.computeCurrentLocale();
	const routeData = state.routeData;
	const isPrerendered = routeData.prerender;
	const routerContext = {
		currentLocale,
		currentDomain: url.hostname,
		routeType: state.responseRouteType,
		isReroute: false,
		allowUnprefixedPath: routeData.origin === "external" && !routeData.segments?.[0]?.some((part) => part.dynamic)
	};
	const routeDecision = compiled.router.match(url.pathname, routerContext);
	switch (routeDecision.type) {
		case "redirect": {
			let location = routeDecision.location;
			if (shouldAppendForwardSlash(compiled.trailingSlash, compiled.format)) location = appendForwardSlash(location);
			return new Response(null, {
				status: routeDecision.status ?? 302,
				headers: { Location: location }
			});
		}
		case "notFound": {
			if (isPrerendered) {
				const prerenderedRes = new Response(response.body, {
					status: 404,
					headers: response.headers
				});
				state.skipErrorReroute = true;
				if (routeDecision.location) prerenderedRes.headers.set("Location", routeDecision.location);
				return prerenderedRes;
			}
			const headers = new Headers();
			if (routeDecision.location) headers.set("Location", routeDecision.location);
			return new Response(null, {
				status: 404,
				headers
			});
		}
	}
	if (i18n.fallback && i18n.fallbackType) {
		const effectiveStatus = isMissingLocalePage(state, routeData, response) ? 404 : response.status;
		const fallbackDecision = computeFallbackRoute({
			pathname: url.pathname,
			responseStatus: effectiveStatus,
			currentLocale,
			fallback: i18n.fallback,
			fallbackType: i18n.fallbackType,
			locales: i18n.locales,
			defaultLocale: i18n.defaultLocale,
			strategy: i18n.strategy,
			base: compiled.base
		});
		switch (fallbackDecision.type) {
			case "redirect": return new Response(null, {
				status: 302,
				headers: { Location: fallbackDecision.pathname + url.search }
			});
			case "rewrite": try {
				return await state.rewrite(fallbackDecision.pathname + url.search);
			} catch {
				break;
			}
		}
	}
	return response;
}
/**
* Whether the render pipeline signals that the page does not exist in the
* requested locale. Two signals exist:
*
* - the fallback sentinel (`X-Astro-Route-Type: fallback`, status 500) for
*   routes of type `fallback`;
* - an on-demand page reached through one of its `fallbackRoutes`, which
*   renders with the `302` that `getDefaultStatusCode` assigns to such
*   matches and no `Location` (#18473; the status stopped being consumed
*   in #15704). A page that took over the response (an explicit redirect or
*   status) is not a missing page and is served as is.
*/
function isMissingLocalePage(state, routeData, response) {
	if (state.responseRouteType === "fallback") return true;
	return isFallbackRouteMatch(routeData, state.pathname) && response.status === 302 && !response.headers.has("Location");
}
// node_modules/astro/dist/i18n/index.js
/**
* Returns an array of only locales, by picking the `code`
* @param locales
*/
function getAllCodes(locales) {
	const result = [];
	for (const loopLocale of locales) if (typeof loopLocale === "string") result.push(loopLocale);
	else result.push(...loopLocale.codes);
	return result;
}
// node_modules/astro/dist/i18n/utils.js
/**
* Parses the value of the `Accept-Language` header:
*
* More info: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept-Language
*
* Complex example: `fr-CH, fr;q=0.9, en;q=0.8, de;q=0.7, *;q=0.5`
*
*/
function parseLocale(header) {
	if (header === "*") return [{
		locale: header,
		qualityValue: void 0
	}];
	const result = [];
	const localeValues = header.split(",").map((str) => str.trim());
	for (const localeValue of localeValues) {
		const split = localeValue.split(";").map((str) => str.trim());
		const localeName = split[0];
		const qualityValue = split[1];
		if (!split) continue;
		if (qualityValue && qualityValue.startsWith("q=")) {
			const qualityValueAsFloat = Number.parseFloat(qualityValue.slice(2));
			if (Number.isNaN(qualityValueAsFloat) || qualityValueAsFloat > 1) result.push({
				locale: localeName,
				qualityValue: void 0
			});
			else result.push({
				locale: localeName,
				qualityValue: qualityValueAsFloat
			});
		} else result.push({
			locale: localeName,
			qualityValue: void 0
		});
	}
	return result;
}
function sortAndFilterLocales(browserLocaleList, locales) {
	const normalizedLocales = getAllCodes(locales).map(normalizeTheLocale);
	return browserLocaleList.filter((browserLocale) => {
		if (browserLocale.locale !== "*") return normalizedLocales.includes(normalizeTheLocale(browserLocale.locale));
		return true;
	}).sort((a, b) => {
		const qa = a.locale === "*" ? a.qualityValue ?? 0 : a.qualityValue ?? 1;
		return (b.locale === "*" ? b.qualityValue ?? 0 : b.qualityValue ?? 1) - qa;
	});
}
/**
* Set the current locale by parsing the value passed from the `Accept-Header`.
*
* If multiple locales are present in the header, they are sorted by their quality value and the highest is selected as current locale.
*
*/
function computePreferredLocale(request, locales) {
	const acceptHeader = request.headers.get("Accept-Language");
	let result = void 0;
	if (acceptHeader) {
		const firstResult = sortAndFilterLocales(parseLocale(acceptHeader), locales).at(0);
		if (firstResult && firstResult.locale !== "*") {
			outer: for (const currentLocale of locales) if (typeof currentLocale === "string") {
				if (normalizeTheLocale(currentLocale) === normalizeTheLocale(firstResult.locale)) {
					result = currentLocale;
					break;
				}
			} else for (const currentCode of currentLocale.codes) if (normalizeTheLocale(currentCode) === normalizeTheLocale(firstResult.locale)) {
				result = currentCode;
				break outer;
			}
		}
	}
	return result;
}
function computePreferredLocaleList(request, locales) {
	const acceptHeader = request.headers.get("Accept-Language");
	let result = [];
	if (acceptHeader) {
		const browserLocaleList = sortAndFilterLocales(parseLocale(acceptHeader), locales);
		if (browserLocaleList.length === 1 && browserLocaleList.at(0).locale === "*") return getAllCodes(locales);
		else if (browserLocaleList.length > 0) {
			for (const browserLocale of browserLocaleList) for (const loopLocale of locales) if (typeof loopLocale === "string") {
				if (normalizeTheLocale(loopLocale) === normalizeTheLocale(browserLocale.locale)) result.push(loopLocale);
			} else for (const code of loopLocale.codes) if (normalizeTheLocale(code) === normalizeTheLocale(browserLocale.locale)) result.push(code);
		}
	}
	return result;
}
function computeCurrentLocale(pathname, locales, defaultLocale) {
	for (const segment of pathname.split("/").map(normalizeThePath)) for (const locale of locales) if (typeof locale === "string") {
		if (!segment.includes(locale)) continue;
		if (normalizeTheLocale(locale) === normalizeTheLocale(segment)) return locale;
	} else if (locale.path === segment) return locale.codes.at(0);
	else for (const code of locale.codes) if (normalizeTheLocale(code) === normalizeTheLocale(segment)) return code;
	for (const locale of locales) if (typeof locale === "string") {
		if (locale === defaultLocale) return locale;
	} else if (locale.path === defaultLocale) return locale.codes.at(0);
}
/**
* Check if any of the route's resolved param values match a configured locale.
* This handles dynamic routes like `[locale]` or `[...path]` where the locale
* isn't in a static segment of the route pathname.
*/
function computeCurrentLocaleFromParams(params, locales) {
	const byNormalizedCode = /* @__PURE__ */ new Map();
	const byPath = /* @__PURE__ */ new Map();
	for (const locale of locales) if (typeof locale === "string") byNormalizedCode.set(normalizeTheLocale(locale), locale);
	else {
		byPath.set(locale.path, locale.codes[0]);
		for (const code of locale.codes) byNormalizedCode.set(normalizeTheLocale(code), code);
	}
	for (const value of Object.values(params)) {
		if (!value) continue;
		const pathMatch = byPath.get(value);
		if (pathMatch) return pathMatch;
		const codeMatch = byNormalizedCode.get(normalizeTheLocale(value));
		if (codeMatch) return codeMatch;
	}
}
// node_modules/astro/dist/core/app/prepare-response.js
/**
* Appends cookies written via `Astro.cookie.set()` to the `Set-Cookie` header
* and marks the response as sent.
*
* This is a pure function with no dependencies on the app; it is shared by
* `handleRequest` and the various error handlers.
*/
function prepareResponse(response, { addCookieHeader }) {
	if (addCookieHeader) for (const setCookieHeaderValue of getSetCookiesFromResponse(response)) response.headers.append("set-cookie", setCookieHeaderValue);
	Reflect.set(response, responseSentSymbol$1, true);
}
// node_modules/astro/dist/core/pages/handler.js
var EMPTY_SLOTS = Object.freeze({});
/**
* Handles dispatch of a matched route (endpoint / redirect / page / fallback)
* at the bottom of the middleware chain. This is a pure dispatch layer — it
* renders whatever route the `FetchState` currently points to without any
* rewrite logic. Rewrites are handled upstream: `executeRewrite()` for
* `Astro.rewrite()` and `handleMiddleware` for `next(payload)`.
*
* `handlePages` is the `next` callback that `handleMiddleware` invokes at
* the end of the middleware chain. Error handlers and the container also
* use it directly for the same dispatch behavior.
*/
async function handlePages(state, ctx) {
	const { logger, streaming } = state;
	state.resetResponseMetadata();
	let response;
	const componentInstance = await state.loadComponentInstance();
	switch (state.routeData.type) {
		case "endpoint":
			response = await renderEndpoint(componentInstance, ctx, state.routeData.prerender, logger, state);
			break;
		case "page": {
			const props = await state.getProps();
			const actionApiContext = state.getActionAPIContext();
			const result = await state.createResult(componentInstance, actionApiContext);
			try {
				response = await renderPage(result, componentInstance?.default, props, state.slots ?? EMPTY_SLOTS, streaming, state.routeData);
			} catch (e) {
				result.cancelled = true;
				throw e;
			}
			state.responseRouteType = "page";
			if (isRoute404(state.routeData.route) || isRoute500(state.routeData.route)) state.skipErrorReroute = true;
			break;
		}
		case "redirect": return new Response(null, {
			status: 404,
			headers: { [ASTRO_ERROR_HEADER]: "true" }
		});
		case "fallback":
			state.responseRouteType = "fallback";
			return new Response(null, { status: 500 });
	}
	const responseCookies = getCookiesFromResponse(response);
	if (responseCookies) state.cookies.merge(responseCookies);
	state.response = response;
	return response;
}
// node_modules/astro/dist/core/routing/match.js
/** Find matching route from pathname */
function matchRoute$1(pathname, manifest) {
	if (isRoute404(pathname)) {
		const errorRoute = manifest.routes.find((route) => isRoute404(route.route));
		if (errorRoute) return errorRoute;
	}
	if (isRoute500(pathname)) {
		const errorRoute = manifest.routes.find((route) => isRoute500(route.route));
		if (errorRoute) return errorRoute;
	}
	return manifest.routes.find((route) => {
		return route.pattern.test(pathname) || route.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
	});
}
/**
* Determines if the given route matches a 404 or 500 error page.
*
* @param {RouteData} route - The route data to check.
* @returns {boolean} `true` if the route matches a 404 or 500 error page; otherwise, `false`.
*/
function isRoute404or500(route) {
	return isRoute404(route.route) || isRoute500(route.route);
}
/**
* Determines if a given route is associated with the server island component.
*
* @param {RouteData} route - The route data object to evaluate.
* @return {boolean} Returns true if the route's component is the server island component; otherwise, false.
*/
function isRouteServerIsland(route) {
	return route.component === SERVER_ISLAND_COMPONENT;
}
// node_modules/astro/dist/core/routing/astro-designed-error-pages.js
function ensure404Route(manifest) {
	if (!manifest.routes.some((route) => isRoute404(route.route))) manifest.routes.push(DEFAULT_404_ROUTE);
	return manifest;
}
// node_modules/astro/dist/core/routing/priority.js
/**
* Comparator for sorting routes in resolution order.
*
* The routes are sorted in by the following rules in order, following the first rule that
* applies:
* - More specific routes are sorted before less specific routes. Here, "specific" means
*   the number of segments in the route, so a parent route is always sorted after its children.
*   For example, `/foo/bar` is sorted before `/foo`.
*   Index routes, originating from a file named `index.astro`, are considered to have one more
*   segment than the URL they represent.
* - Static routes are sorted before dynamic routes.
*   For example, `/foo/bar` is sorted before `/foo/[bar]`.
* - Dynamic routes with single parameters are sorted before dynamic routes with rest parameters.
*   For example, `/foo/[bar]` is sorted before `/foo/[...bar]`.
* - Prerendered routes are sorted before non-prerendered routes.
* - Endpoints are sorted before pages.
*   For example, a file `/foo.ts` is sorted before `/bar.astro`.
* - If both routes are equal regarding all previous conditions, they are sorted alphabetically.
*   For example, `/bar` is sorted before `/foo`.
*   The definition of "alphabetically" is dependent on the default locale of the running system.
*/
function routeComparator(a, b) {
	const commonLength = Math.min(a.segments.length, b.segments.length);
	for (let index = 0; index < commonLength; index++) {
		const aSegment = a.segments[index];
		const bSegment = b.segments[index];
		const aIsStatic = aSegment.every((part) => !part.dynamic && !part.spread);
		const bIsStatic = bSegment.every((part) => !part.dynamic && !part.spread);
		if (aIsStatic && bIsStatic) {
			const aContent = aSegment.map((part) => part.content).join("");
			const bContent = bSegment.map((part) => part.content).join("");
			if (aContent !== bContent) return aContent.localeCompare(bContent);
		}
		if (aIsStatic !== bIsStatic) return aIsStatic ? -1 : 1;
		const aAllDynamic = aSegment.every((part) => part.dynamic);
		if (aAllDynamic !== bSegment.every((part) => part.dynamic)) return aAllDynamic ? 1 : -1;
		const aHasSpread = aSegment.some((part) => part.spread);
		if (aHasSpread !== bSegment.some((part) => part.spread)) return aHasSpread ? 1 : -1;
	}
	const aLength = a.segments.length;
	const bLength = b.segments.length;
	if (aLength !== bLength) {
		const aEndsInRest = a.segments.at(-1)?.some((part) => part.spread);
		const bEndsInRest = b.segments.at(-1)?.some((part) => part.spread);
		if (aEndsInRest !== bEndsInRest && Math.abs(aLength - bLength) === 1) {
			if (aLength > bLength && aEndsInRest) return 1;
			if (bLength > aLength && bEndsInRest) return -1;
		}
		return aLength > bLength ? -1 : 1;
	}
	if (a.type === "endpoint" !== (b.type === "endpoint")) return a.type === "endpoint" ? -1 : 1;
	return a.route.localeCompare(b.route);
}
// node_modules/astro/dist/core/routing/router.js
/**
* Matches request pathnames against a route list with base and trailing slash rules.
*/
var Router = class {
	#routes;
	#base;
	#baseWithoutTrailingSlash;
	#buildFormat;
	#trailingSlash;
	constructor(routes, options) {
		this.#routes = [...routes].sort(routeComparator);
		this.#base = normalizeBase(options.base);
		this.#baseWithoutTrailingSlash = removeTrailingForwardSlash(this.#base);
		this.#buildFormat = options.buildFormat;
		this.#trailingSlash = options.trailingSlash;
	}
	/**
	* Match an input pathname against the route list.
	* If allowWithoutBase is true, a non-base-prefixed path is still considered.
	*/
	match(inputPathname, { allowWithoutBase = false } = {}) {
		const normalized = getRedirectForPathname(inputPathname);
		if (normalized.redirect) return {
			type: "redirect",
			location: normalized.redirect,
			status: 301
		};
		if (this.#base !== "/") {
			const baseWithSlash = `${this.#baseWithoutTrailingSlash}/`;
			if (this.#trailingSlash === "always" && (normalized.pathname === this.#baseWithoutTrailingSlash || normalized.pathname === this.#base)) return {
				type: "redirect",
				location: baseWithSlash,
				status: 301
			};
			if (this.#trailingSlash === "never" && normalized.pathname === baseWithSlash) return {
				type: "redirect",
				location: this.#baseWithoutTrailingSlash,
				status: 301
			};
		}
		const baseResult = stripBase(normalized.pathname, this.#base, this.#baseWithoutTrailingSlash, this.#trailingSlash);
		if (!baseResult) {
			if (!allowWithoutBase) return {
				type: "none",
				reason: "outside-base"
			};
		}
		let pathname = baseResult ?? normalized.pathname;
		if (this.#buildFormat === "file") pathname = normalizeFileFormatPathname(pathname);
		const route = this.#routes.find((candidate) => {
			if (candidate.pattern.test(pathname)) return true;
			return candidate.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
		});
		if (!route) return {
			type: "none",
			reason: "no-match"
		};
		return {
			type: "match",
			route,
			params: getParams(route, pathname),
			pathname
		};
	}
	/**
	* Returns all routes that match the given pathname, in priority order.
	* Used when the first match (e.g. a prerendered route) cannot serve
	* the request and subsequent matches need to be tried.
	*/
	matchAll(inputPathname, { allowWithoutBase = false } = {}) {
		const normalized = getRedirectForPathname(inputPathname);
		if (normalized.redirect) return [];
		const baseResult = stripBase(normalized.pathname, this.#base, this.#baseWithoutTrailingSlash, this.#trailingSlash);
		if (!baseResult && !allowWithoutBase) return [];
		let pathname = baseResult ?? normalized.pathname;
		if (this.#buildFormat === "file") pathname = normalizeFileFormatPathname(pathname);
		return this.#routes.filter((candidate) => {
			if (candidate.pattern.test(pathname)) return true;
			return candidate.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
		});
	}
};
/**
* Normalize a base path to a leading-slash form.
*/
function normalizeBase(base) {
	if (!base) return "/";
	if (base === "/") return base;
	return prependForwardSlash(base);
}
/**
* Provide a redirect target for pathnames that need correction.
* - Ensures a leading slash.
* - Collapses multiple leading slashes into a single slash redirect.
*/
function getRedirectForPathname(pathname) {
	let value = prependForwardSlash(pathname);
	if (value.startsWith("//")) return {
		pathname: value,
		redirect: `/${value.replace(/^\/+/, "")}`
	};
	return { pathname: value };
}
/**
* Strip the configured base from the pathname and account for trailing slash policies.
* Returns null if the pathname is outside the base or should be redirected elsewhere.
*/
function stripBase(pathname, base, baseWithoutTrailingSlash, trailingSlash) {
	if (base === "/") return pathname;
	const baseWithSlash = `${baseWithoutTrailingSlash}/`;
	if (pathname === baseWithoutTrailingSlash || pathname === base) return trailingSlash === "always" ? null : "/";
	if (pathname === baseWithSlash) return trailingSlash === "never" ? null : "/";
	if (pathname.startsWith(baseWithSlash)) return pathname.slice(baseWithoutTrailingSlash.length);
	return null;
}
/**
* Normalize file-format pathnames by removing .html and /index.html suffixes.
*/
function normalizeFileFormatPathname(pathname) {
	if (pathname.endsWith("/index.html")) {
		const trimmed = pathname.slice(0, -11);
		return trimmed === "" ? "/" : trimmed;
	}
	if (pathname.endsWith(".html")) {
		const trimmed = pathname.slice(0, -5);
		return trimmed === "" ? "/" : trimmed;
	}
	return pathname;
}
// node_modules/astro/dist/core/routing/route-table.js
function compileRouteTable(manifest, routes) {
	const routesList = ensure404Route({ routes });
	const router = new Router(routesList.routes, {
		base: manifest.base,
		trailingSlash: manifest.trailingSlash,
		buildFormat: manifest.buildFormat
	});
	return {
		routes: routesList.routes,
		router
	};
}
var routeTables = createManifestMemo((manifest) => compileRouteTable(manifest, (manifest.routes ?? []).map((route) => route.routeData)));
/**
* The route table for a manifest: the derived route list (with the default
* 404 ensured) and the compiled router. All route reads — matching, rewrites,
* custom-404 fallbacks, `manifestData` accessors — go through this single
* entry so dev HMR updates are visible to every consumer at once.
*/
function getRouteTable(manifest) {
	return routeTables.get(manifest);
}
/**
* Atomically replaces the route table for a manifest (dev `astro:routes-updated`).
* Runs `ensure404Route` on the new list, compiles a fresh `Router`, and swaps
* the memo entry in one step, so no consumer can observe a half-updated table.
*/
function updateRouteTable(manifest, routes) {
	routeTables.set(manifest, compileRouteTable(manifest, [...routes]));
}
/**
* Low-level route matching against the manifest routes. Returns the matched
* `RouteData` or `undefined`. Does not filter prerendered routes or check
* public assets — use the app-level match for that.
*/
function matchRoute(manifest, pathname) {
	const match = getRouteTable(manifest).router.match(pathname, { allowWithoutBase: true });
	if (match.type !== "match") return void 0;
	return match.route;
}
/**
* Returns all routes matching the given pathname, in priority order. Used when
* the first match cannot serve the request (e.g. a prerendered dynamic route
* that doesn't cover this specific path) and the caller needs to try
* subsequent matches.
*/
function matchAllRoutes(manifest, pathname) {
	return getRouteTable(manifest).router.matchAll(pathname, { allowWithoutBase: true });
}
// node_modules/astro/dist/core/cache/provider.js
var cacheProviderMemo = createAsyncManifestMemo(async (manifest) => {
	if (manifest.cacheProvider) {
		const factory = (await manifest.cacheProvider())?.default || null;
		return factory ? factory(manifest.cacheConfig?.options) : null;
	}
	return null;
});
/** Resolves the cache provider from the manifest, `null` when none. */
function getCacheProvider(manifest) {
	return cacheProviderMemo.get(manifest);
}
// node_modules/astro/dist/core/cache/runtime/utils.js
/**
* Generate default cache response headers from CacheOptions.
* Used when the provider doesn't supply its own `setHeaders()`.
*/
function defaultSetHeaders(options) {
	const headers = new Headers();
	const directives = [];
	if (options.maxAge !== void 0) directives.push(`max-age=${options.maxAge}`);
	if (options.swr !== void 0) directives.push(`stale-while-revalidate=${options.swr}`);
	if (directives.length > 0) headers.set("CDN-Cache-Control", directives.join(", "));
	if (options.tags && options.tags.length > 0) headers.set("Cache-Tag", options.tags.join(", "));
	if (options.lastModified) headers.set("Last-Modified", options.lastModified.toUTCString());
	if (options.etag) headers.set("ETag", options.etag);
	return headers;
}
function isLiveDataEntry(value) {
	return value != null && typeof value === "object" && "id" in value && "data" in value && "cacheHint" in value;
}
// node_modules/astro/dist/core/cache/runtime/cache.js
var APPLY_HEADERS = Symbol.for("astro:cache:apply");
var IS_ACTIVE = Symbol.for("astro:cache:active");
var AstroCache = class {
	#options = {};
	#tags = /* @__PURE__ */ new Set();
	#disabled = false;
	#provider;
	enabled = true;
	constructor(provider) {
		this.#provider = provider;
	}
	set(input) {
		if (input === false) {
			this.#disabled = true;
			this.#tags.clear();
			this.#options = {};
			return;
		}
		this.#disabled = false;
		let options;
		if (isLiveDataEntry(input)) {
			if (!input.cacheHint) return;
			options = input.cacheHint;
		} else options = input;
		if ("maxAge" in options && options.maxAge !== void 0) this.#options.maxAge = options.maxAge;
		if ("swr" in options && options.swr !== void 0) this.#options.swr = options.swr;
		if ("etag" in options && options.etag !== void 0) this.#options.etag = options.etag;
		if (options.lastModified !== void 0) {
			if (!this.#options.lastModified || options.lastModified > this.#options.lastModified) this.#options.lastModified = options.lastModified;
		}
		if (options.tags) for (const tag of options.tags) this.#tags.add(tag);
	}
	get tags() {
		return [...this.#tags];
	}
	/**
	* Get the current cache options (read-only snapshot).
	* Includes all accumulated options: maxAge, swr, tags, etag, lastModified.
	*/
	get options() {
		return {
			...this.#options,
			tags: this.tags
		};
	}
	async invalidate(input) {
		if (!this.#provider) throw new AstroError(CacheNotEnabled);
		let options;
		if (isLiveDataEntry(input)) options = { tags: input.cacheHint?.tags ?? [] };
		else options = input;
		return this.#provider.invalidate(options);
	}
	/** @internal */
	[APPLY_HEADERS](response, request) {
		if (this.#disabled) return;
		const finalOptions = {
			...this.#options,
			tags: this.tags
		};
		if (finalOptions.maxAge === void 0 && !finalOptions.tags?.length) return;
		const headers = this.#provider?.setHeaders?.(finalOptions, request) ?? defaultSetHeaders(finalOptions);
		for (const [key, value] of headers) response.headers.set(key, value);
		if (!response.headers.has("Cache-Control") && !response.headers.has("Expires") && (response.headers.has("Last-Modified") || response.headers.has("ETag"))) response.headers.set("Cache-Control", "no-cache");
	}
	/** @internal */
	get [IS_ACTIVE]() {
		return !this.#disabled && (this.#options.maxAge !== void 0 || this.#tags.size > 0);
	}
};
/**
* Apply cache headers to a response.
*/
function applyCacheHeaders(cache, response, request) {
	if (APPLY_HEADERS in cache) cache[APPLY_HEADERS](response, request);
}
// node_modules/astro/dist/core/cache/runtime/noop.js
/**
* A no-op cache implementation used in dev mode when cache is configured.
* The API is available so user code doesn't need conditional checks,
* but nothing is actually cached.
*/
var EMPTY_OPTIONS = Object.freeze({ tags: [] });
var NoopAstroCache = class {
	enabled = false;
	set() {}
	get tags() {
		return [];
	}
	get options() {
		return EMPTY_OPTIONS;
	}
	async invalidate() {}
};
var hasWarned = false;
/**
* A no-op cache used when cache is not configured.
* Logs a warning on first use instead of throwing, so libraries
* can call cache methods without needing try/catch.
* `invalidate()` still throws since it implies the caller
* expects purging to actually work.
*/
var DisabledAstroCache = class {
	enabled = false;
	#logger;
	constructor(logger) {
		this.#logger = logger;
	}
	#warn() {
		if (!hasWarned) {
			hasWarned = true;
			this.#logger?.warn("cache", "`cache.set()` was called but caching is not enabled. Configure a cache provider in your Astro config under `cache` to enable caching.");
		}
	}
	set() {
		this.#warn();
	}
	get tags() {
		return [];
	}
	get options() {
		return EMPTY_OPTIONS;
	}
	async invalidate() {
		throw new AstroError(CacheNotEnabled);
	}
};
// node_modules/astro/dist/core/routing/parts.js
var ROUTE_DYNAMIC_SPLIT = /\[(.+?\(.+?\)|.+?)\]/;
var ROUTE_SPREAD = /^\.{3}.+$/;
function getParts(part, file) {
	const result = [];
	part.split(ROUTE_DYNAMIC_SPLIT).map((str, i) => {
		if (!str) return;
		const dynamic = i % 2 === 1;
		const [, content] = dynamic ? /([^(]+)$/.exec(str) || [null, null] : [null, str];
		if (!content || dynamic && !/^(?:\.\.\.)?[\w$]+$/.test(content)) throw new Error(`Invalid route ${file} — parameter name must match /^[a-zA-Z0-9_$]+$/`);
		result.push({
			content,
			dynamic,
			spread: dynamic && ROUTE_SPREAD.test(content)
		});
	});
	return result;
}
// node_modules/astro/dist/core/cache/runtime/route-matching.js
/**
* Compile config-level cache route patterns into RegExps.
* The result is memoized on the pipeline — this function is only called once,
* on the first request that needs route matching.
* Returns compiled patterns sorted by Astro's standard route priority (most specific first).
*/
function compileCacheRoutes(routes, base, trailingSlash) {
	const compiled = Object.entries(routes).map(([path, options]) => {
		const segments = removeLeadingForwardSlash(path).split("/").filter(Boolean).map((s) => getParts(s, path));
		return {
			pattern: getPattern(segments, base, trailingSlash),
			options,
			segments,
			route: path
		};
	});
	compiled.sort((a, b) => routeComparator({
		segments: a.segments,
		route: a.route,
		type: "page"
	}, {
		segments: b.segments,
		route: b.route,
		type: "page"
	}));
	return compiled;
}
/**
* Called per-request to find the first matching cache rule for a given pathname.
*/
function matchCacheRoute(pathname, compiledRoutes) {
	for (const route of compiledRoutes) if (route.pattern.test(pathname)) return route.options;
	return null;
}
// node_modules/astro/dist/core/cache/handler.js
var CACHE_KEY = "cache";
/**
* Registers a cache provider on the given `FetchState`. When
* `state.resolve('cache')` is first called, the appropriate cache
* implementation is created (disabled, noop for dev, or real).
*
* Returns synchronously when cache is not configured or in dev mode.
*/
function provideCache(state) {
	const manifest = state.manifest;
	if (!manifest.cacheConfig) {
		state.provide(CACHE_KEY, { create: () => new DisabledAstroCache(state.logger) });
		return;
	}
	if (getEnvironment(manifest).runtimeMode === "development") {
		state.provide(CACHE_KEY, { create: () => new NoopAstroCache() });
		return;
	}
	return provideCacheAsync(state, manifest);
}
async function provideCacheAsync(state, manifest) {
	const cacheProvider = await getCacheProvider(manifest);
	state.provide(CACHE_KEY, { create() {
		const cache = new AstroCache(cacheProvider);
		if (manifest.cacheConfig?.routes) {
			const matched = matchCacheRoute(state.pathname, getCompiledCacheRoutes(manifest));
			if (matched) cache.set(matched);
		}
		return cache;
	} });
}
/**
* Wraps a render callback with cache provider logic. Handles both
* runtime caching (onRequest) and CDN-based providers (headers only).
*
* - When a cache provider with `onRequest` is configured, the callback
*   is wrapped so the provider can serve from cache or fall through.
* - When only CDN headers are needed, the callback runs directly and
*   cache headers are applied to the response.
* - When no cache provider is configured, the callback runs as-is.
*
* Cache headers (`CDN-Cache-Control`, `Cache-Tag`) are stripped from
* the final response after the runtime provider has read them.
*/
async function handleCache(state, next) {
	markFeatureUsed(state.manifest, FetchFeatures.cache);
	if (!state.manifest.cacheProvider) return next();
	const cache = state.resolve(CACHE_KEY);
	const cacheProvider = await getCacheProvider(state.manifest);
	if (cacheProvider?.onRequest) {
		const response = await cacheProvider.onRequest({
			request: state.request,
			url: new URL(state.request.url),
			waitUntil: state.renderOptions.waitUntil,
			logger: {
				info(msg) {
					state.logger.info("cache", msg);
				},
				warn(msg) {
					state.logger.warn("cache", msg);
				},
				error(msg) {
					state.logger.error("cache", msg);
				}
			}
		}, async () => {
			const res = await next();
			applyCacheHeaders(cache, res, state.request);
			return res;
		});
		response.headers.delete("CDN-Cache-Control");
		response.headers.delete("Cache-Tag");
		return response;
	}
	const response = await next();
	applyCacheHeaders(cache, response, state.request);
	return response;
}
var compiledCacheRoutesMemo = createManifestMemo((manifest) => manifest.cacheConfig?.routes ? compileCacheRoutes(manifest.cacheConfig.routes, manifest.base, manifest.trailingSlash) : []);
/**
* Config-level cache routes compiled from `manifest.cacheConfig`, derived
* lazily on the first cache-seeded request.
*/
function getCompiledCacheRoutes(manifest) {
	return compiledCacheRoutesMemo.get(manifest);
}
// node_modules/astro/dist/core/session/provider-disabled.js
function provideSession(state) {
	markFeatureUsed(state.manifest, FetchFeatures.sessions);
}
// node_modules/astro/dist/core/app/validate-headers.js
/**
* Parses a potentially comma-separated multi-value header (as produced by
* proxy chains) and returns the first value, trimmed of whitespace.
* Returns `undefined` when the header is absent or empty.
*/
function getFirstForwardedValue$1(multiValueHeader) {
	return multiValueHeader?.toString().split(",").map((e) => e.trim())[0];
}
/**
* A host is a hostname (DNS name or IPv4 address) with an optional port. Anything else,
* such as userinfo (`user@`), path, query or fragment characters, whitespace or
* percent-encoding, is not a valid `Host`/`X-Forwarded-Host` value.
*/
var HOST_RE = /^[\w-]+(?:\.[\w-]+)*(?::\d{1,5})?$/;
/**
* Returns the host only if it is a plain `hostname[:port]`, otherwise `undefined`.
*/
function sanitizeHost(host) {
	if (!host) return void 0;
	if (!HOST_RE.test(host)) return void 0;
	return host;
}
/**
* Parses a `Host`/`X-Forwarded-Host` value into its hostname and port. Returns
* `undefined` for anything that isn't a plain `hostname[:port]`.
*/
function parseHost(host) {
	const sanitized = sanitizeHost(host);
	if (!sanitized) return void 0;
	const [hostname, port] = sanitized.split(":");
	const urlString = `http://${sanitized}`;
	if (!URL.canParse(urlString)) return void 0;
	const url = new URL(urlString);
	if (url.username !== "" || url.password !== "" || url.hostname !== hostname.toLowerCase()) return;
	return {
		host: sanitized,
		hostname: url.hostname,
		port
	};
}
/**
* Whether a single entry allows this protocol, hostname and port together, using the same
* rules as image `remotePatterns` (see `matchOrigin`).
*
* - `port` is the port of the host (e.g. from `example.com:8080`).
* - `forwardedPort` is the `X-Forwarded-Port` value. It is only allowed by an entry that
*   lists it explicitly.
*/
function matchesEntry(entry, protocol, host, forwardedPort) {
	const url = {
		protocol: `${protocol}:`,
		hostname: host.hostname,
		port: host.port ?? ""
	};
	if (forwardedPort !== void 0) return Boolean(entry.port) && matchOrigin({
		...url,
		port: forwardedPort
	}, entry);
	return matchOrigin(url, entry);
}
function matchesAnyEntry(allowedDomains, protocol, host, forwardedPort) {
	return allowedDomains.some((entry) => matchesEntry(entry, protocol, host, forwardedPort));
}
/**
* Validate a host against allowedDomains.
* Returns the host only if it matches an allowed pattern; otherwise, undefined.
* This prevents SSRF attacks by ensuring the Host header is trusted.
*/
function validateHost(host, protocol, allowedDomains) {
	if (!allowedDomains || allowedDomains.length === 0) return void 0;
	const parsed = parseHost(host);
	if (!parsed) return void 0;
	return matchesAnyEntry(allowedDomains, protocol, parsed) ? parsed.host : void 0;
}
/** A protocol value such as `https`, without the trailing colon. */
var PROTOCOL_RE = /^[a-z][a-z0-9+.-]*$/i;
/**
* Validate forwarded headers (proto, host, port) against allowedDomains.
*
* Protocol, host and port are validated together against each entry, never one at a time:
* - The forwarded host is accepted if an entry allows it with the forwarded protocol, or
*   with `fallback.protocol` (the protocol the server would otherwise use).
* - The forwarded protocol is accepted only if an entry for the host in use (the accepted
*   forwarded host, or else `fallback.host`) allows it. If no entry matches that host, the
*   forwarded protocol is not trusted.
* - The forwarded port is accepted only if the entry for the host in use lists it.
*
* Returns the values to apply. Values that aren't returned must not be applied.
*
* @param fallback What the server would use without forwarded headers: the protocol of the
*   connection or platform request, and the `Host` header or request URL host.
*/
function validateForwardedHeaders(forwardedProtocol, forwardedHost, forwardedPort, allowedDomains, fallback) {
	if (!allowedDomains || allowedDomains.length === 0) return {};
	const protocol = forwardedProtocol && PROTOCOL_RE.test(forwardedProtocol) ? forwardedProtocol.toLowerCase() : void 0;
	const port = forwardedPort && /^\d{1,5}$/.test(forwardedPort) ? forwardedPort : void 0;
	const protocols = protocol ? [protocol, fallback.protocol] : [fallback.protocol];
	/**
	* Finds the first protocol that an entry allows for this host, and whether the forwarded
	* port is allowed with it. A forwarded port that isn't listed for the host is dropped
	* rather than rejecting the host.
	*/
	const resolve = (host, candidates) => {
		for (const candidate of candidates) {
			if (port !== void 0 && matchesAnyEntry(allowedDomains, candidate, host, port)) return {
				protocol: candidate,
				port
			};
			if (matchesAnyEntry(allowedDomains, candidate, host)) return {
				protocol: candidate,
				port: void 0
			};
		}
	};
	const result = {};
	const parsedForwardedHost = parseHost(forwardedHost);
	const forwardedMatch = parsedForwardedHost && resolve(parsedForwardedHost, protocols);
	if (parsedForwardedHost && forwardedMatch) {
		result.host = parsedForwardedHost.host;
		if (protocol !== void 0 && forwardedMatch.protocol === protocol) result.protocol = protocol;
		if (forwardedMatch.port !== void 0) result.port = forwardedMatch.port;
		return result;
	}
	const parsedFallbackHost = parseHost(fallback.host);
	const fallbackMatch = parsedFallbackHost && resolve(parsedFallbackHost, protocols);
	if (fallbackMatch) {
		if (protocol !== void 0 && fallbackMatch.protocol === protocol) result.protocol = protocol;
		if (fallbackMatch.port !== void 0) result.port = fallbackMatch.port;
	}
	return result;
}
// node_modules/astro/dist/core/output-filename.js
function getOutputFilename(buildFormat, name, routeData) {
	if (routeData.type === "endpoint") return name;
	if (name === "/" || name === "") return name === "" ? "index.html" : "/index.html";
	if (buildFormat === "file" || STATUS_CODE_PAGES.has(name)) return `${removeTrailingForwardSlash(name || "index")}.html`;
	if (buildFormat === "preserve" && !routeData.isIndex) return `${removeTrailingForwardSlash(name || "index")}.html`;
	return `${removeTrailingForwardSlash(name)}/index.html`;
}
// node_modules/astro/dist/core/errors/default-handler.js
/**
* The default error strategy used in production SSR. Attempts to render the
* matching error route (404.astro / 500.astro), falling back to a plain
* response with the given status. Handles prerendered error pages via
* `prerenderedErrorPageFetch`.
*
* @param streaming Whether to stream the rendered error page. When `undefined`,
*   the environment default (`defaultStreaming`) applies.
*/
async function renderDefaultError(manifest, request, { status, response: originalResponse, skipMiddleware = false, error, pathname, ...resolvedRenderOptions }, streaming) {
	const resolvedPathname = pathname ?? new FetchState(manifest, request).pathname;
	const routeTable = getRouteTable(manifest);
	const errorRouteData = matchRoute$1(getErrorRoutePath(resolvedPathname, status, routeTable.routes, manifest.i18n?.locales, manifest.trailingSlash === "always"), routeTable);
	const url = new URL(request.url);
	if (errorRouteData) {
		if (errorRouteData.prerender) {
			const allowedDomains = manifest.allowedDomains;
			const safeOrigin = validateHost(url.host, url.protocol.replace(":", ""), allowedDomains) ? url.origin : `${url.protocol}//localhost`;
			const statusURL = new URL(`${removeTrailingForwardSlash(manifest.base)}${getOutputFilename(manifest.buildFormat, errorRouteData.route, errorRouteData)}`, safeOrigin);
			if (statusURL.toString() !== request.url && resolvedRenderOptions.prerenderedErrorPageFetch) try {
				const newResponse = mergeResponses(await resolvedRenderOptions.prerenderedErrorPageFetch(statusURL.toString()), originalResponse, {
					status,
					removeContentEncodingHeaders: true
				});
				prepareResponse(newResponse, resolvedRenderOptions);
				return newResponse;
			} catch {
				const response = mergeResponses(new Response(null, { status }), originalResponse);
				prepareResponse(response, resolvedRenderOptions);
				return response;
			}
		}
		const mod = await getEnvironment(manifest).getComponentByRoute(manifest, errorRouteData);
		const errorState = new FetchState(manifest, request);
		if (streaming !== void 0) errorState.streaming = streaming;
		errorState.skipMiddleware = skipMiddleware;
		errorState.clientAddress = resolvedRenderOptions.clientAddress;
		errorState.routeData = errorRouteData;
		errorState.pathname = resolvedPathname;
		errorState.status = status;
		errorState.componentInstance = mod;
		errorState.locals = resolvedRenderOptions.locals ?? {};
		errorState.initialProps = { error };
		try {
			await provideSession(errorState);
			await provideCache(errorState);
			const response = await handleMiddleware(errorState, handlePages);
			if (rewroteToEmptyErrorResponse(skipMiddleware, errorRouteData, errorState.routeData, response)) return renderDefaultError(manifest, request, {
				...resolvedRenderOptions,
				status,
				error,
				response: originalResponse,
				skipMiddleware: true,
				pathname: resolvedPathname
			}, streaming);
			const newResponse = mergeResponses(response, originalResponse);
			prepareResponse(newResponse, resolvedRenderOptions);
			return newResponse;
		} catch {
			if (skipMiddleware === false) return renderDefaultError(manifest, request, {
				...resolvedRenderOptions,
				status,
				error,
				response: originalResponse,
				skipMiddleware: true,
				pathname: resolvedPathname
			}, streaming);
		} finally {
			await errorState.finalizeAll();
		}
	}
	const response = mergeResponses(new Response(null, { status }), originalResponse);
	prepareResponse(response, resolvedRenderOptions);
	return response;
}
function mergeResponses(newResponse, originalResponse, override) {
	let newResponseHeaders = newResponse.headers;
	if (override?.removeContentEncodingHeaders) {
		newResponseHeaders = new Headers(newResponseHeaders);
		newResponseHeaders.delete("Content-Encoding");
		newResponseHeaders.delete("Content-Length");
	}
	if (!originalResponse) {
		if (override !== void 0) return new Response(newResponse.body, {
			status: override.status,
			statusText: newResponse.statusText,
			headers: newResponseHeaders
		});
		return newResponse;
	}
	const status = override?.status ? override.status : originalResponse.status === 200 ? newResponse.status : originalResponse.status;
	try {
		originalResponse.headers.delete("Content-type");
		originalResponse.headers.delete("Content-Length");
		originalResponse.headers.delete("Transfer-Encoding");
	} catch {}
	const newHeaders = new Headers();
	const seen = /* @__PURE__ */ new Set();
	for (const [name, value] of originalResponse.headers) {
		newHeaders.append(name, value);
		seen.add(name.toLowerCase());
	}
	for (const [name, value] of newResponseHeaders) {
		const lower = name.toLowerCase();
		if (!seen.has(lower) || lower === "set-cookie") newHeaders.append(name, value);
	}
	const mergedResponse = new Response(newResponse.body, {
		status,
		statusText: status === 200 ? newResponse.statusText : originalResponse.statusText,
		headers: newHeaders
	});
	const originalCookies = getCookiesFromResponse(originalResponse);
	const newCookies = getCookiesFromResponse(newResponse);
	if (originalCookies) {
		if (newCookies) originalCookies.merge(newCookies);
		attachCookiesToResponse(mergedResponse, originalCookies);
	} else if (newCookies) attachCookiesToResponse(mergedResponse, newCookies);
	return mergedResponse;
}
// node_modules/astro/dist/core/errors/build-handler.js
/**
* The error strategy used during static build / prerendering.
*
* - For 500 errors, returns the original response if present, otherwise
*   throws so the build surfaces the underlying error to the developer.
* - For other errors (e.g. 404), delegates to `renderDefaultError` with
*   `prerenderedErrorPageFetch` cleared (the build pipeline can't fetch
*   prerendered pages the way production SSR can).
*/
async function renderBuildError(manifest, request, options) {
	if (options.status === 500) {
		if (options.response) return options.response;
		throw options.error;
	}
	return renderDefaultError(manifest, request, {
		...options,
		prerenderedErrorPageFetch: void 0
	});
}
// node_modules/astro/dist/core/errors/dev-handler.js
/**
* The dev-server error strategy. Renders custom 404/500 routes if the user
* has them, otherwise throws so Vite's dev overlay is shown. Shared between
* the Vite dev server and the non-runnable dev pipeline; only
* `shouldInjectCspMetaTags` differs between them (carried by the
* environment record's `injectCspMetaTagsOnErrorPages` static).
*/
async function renderDevError(manifest, request, { skipMiddleware = false, error, status, response: _response, pathname, ...resolvedRenderOptions }, { shouldInjectCspMetaTags }) {
	if (isAstroError(error) && [MiddlewareNoDataOrNextCalled.name, MiddlewareNotAResponse.name].includes(error.name)) throw error;
	const resolvedPathname = pathname ?? new FetchState(manifest, request).pathname;
	const renderRoute = async (routeData) => {
		try {
			const preloadedComponent = await getEnvironment(manifest).getComponentByRoute(manifest, routeData);
			const errorState = new FetchState(manifest, request);
			errorState.skipMiddleware = skipMiddleware;
			errorState.clientAddress = resolvedRenderOptions.clientAddress;
			errorState.shouldInjectCspMetaTags = shouldInjectCspMetaTags ? !!manifest.csp : false;
			errorState.routeData = routeData;
			errorState.pathname = resolvedPathname;
			errorState.status = status;
			errorState.componentInstance = preloadedComponent;
			errorState.locals = resolvedRenderOptions.locals ?? {};
			errorState.initialProps = { error };
			await provideCache(errorState);
			const response = await handleMiddleware(errorState, handlePages);
			if (rewroteToEmptyErrorResponse(skipMiddleware, routeData, errorState.routeData, response)) return renderDevError(manifest, request, {
				...resolvedRenderOptions,
				status,
				error,
				skipMiddleware: true,
				pathname: resolvedPathname
			}, { shouldInjectCspMetaTags });
			if (error) getLogger(manifest).error("router", error.stack || error.message);
			return response;
		} catch (_err) {
			if (skipMiddleware === false) return renderDevError(manifest, request, {
				...resolvedRenderOptions,
				status: 500,
				skipMiddleware: true,
				error: _err,
				pathname: resolvedPathname
			}, { shouldInjectCspMetaTags });
			throw _err;
		}
	};
	if (status === 404) {
		const custom404 = getCustom404Route(getRouteTable(manifest));
		if (custom404) return renderRoute(custom404);
	}
	const custom500 = getCustom500Route(getRouteTable(manifest));
	if (!custom500) throw error;
	else return renderRoute(custom500);
}
// node_modules/astro/dist/core/errors/handler.js
/**
* Renders the error page (404.astro / 500.astro or a plain response) for a
* request, dispatching to the strategy the manifest's environment selects:
* production/container default, dev (overlay + custom error routes, with or
* without CSP meta-tag injection), or build (500s throw so the build fails).
*
* @param streaming The app's streaming flag for the production default
*   strategy. When `undefined`, the environment default applies.
*/
function renderErrorPage(manifest, request, options, streaming) {
	const env = getEnvironment(manifest);
	switch (env.errorStrategy) {
		case "dev": return renderDevError(manifest, request, options, { shouldInjectCspMetaTags: env.injectCspMetaTagsOnErrorPages });
		case "build": return renderBuildError(manifest, request, options);
		case "default": return renderDefaultError(manifest, request, options, streaming);
	}
}
/**
* Dispatches an internal error render for a request flowing through the
* handler chain: through the facade's late-bound `renderError` hook when the
* state was built by `BaseApp.render`'s fast path (preserving instance
* overrides/reassignments, e.g. cloudflare's prerender-error propagation),
* else through the environment's strategy via {@link renderErrorPage}.
*/
function renderErrorFromState(state, request, options) {
	if (state.renderError) return state.renderError(request, options);
	return renderErrorPage(state.manifest, request, options);
}
/**
* Whether a middleware rewrite (`ctx.rewrite()` / `next(payload)`) issued while
* rendering the error page dead-ended in another empty reroutable (404/500)
* response. The rewrite swaps the state's routeData away from the error route,
* so returning that render as-is would produce a blank page; the error handler
* should instead retry rendering the error page without middleware.
*
* @param skipMiddleware Whether middleware was already skipped for this render.
* @param errorRouteData The error route matched before middleware ran.
* @param renderedRouteData The route data on the state after middleware ran.
* @param response The response produced by the middleware-driven render.
*/
function rewroteToEmptyErrorResponse(skipMiddleware, errorRouteData, renderedRouteData, response) {
	return skipMiddleware === false && renderedRouteData !== errorRouteData && response.body === null && REROUTABLE_STATUS_CODES.includes(response.status);
}
// node_modules/astro/dist/core/middleware/callMiddleware.js
/**
* Utility function that is in charge of calling the middleware.
*
* It accepts a `R` generic, which usually is the `Response` returned.
* It is a generic because endpoints can return a different payload.
*
* When calling a middleware, we provide a `next` function, this function might or
* might not be called.
*
* A middleware, to behave correctly, can:
* - return a `Response`;
* - call `next`;
*
* Failing doing so will result an error. A middleware can call `next` and do not return a
* response. A middleware cannot call `next` and return a new `Response` from scratch (maybe with a redirect).
*
* ```js
* const onRequest = async (context, next) => {
*   const response = await next(context);
*   return response;
* }
* ```
*
* ```js
* const onRequest = async (context, next) => {
*   context.locals = "foo";
*   next();
* }
* ```
*
* @param onRequest The function called which accepts a `context` and a `resolve` function
* @param apiContext The API context
* @param responseFunction A callback function that should return a promise with the response
*/
async function callMiddleware(onRequest, apiContext, responseFunction) {
	let nextCalled = false;
	let responseFunctionPromise = void 0;
	const next = async (payload) => {
		nextCalled = true;
		responseFunctionPromise = responseFunction(apiContext, payload);
		return responseFunctionPromise;
	};
	const middlewarePromise = onRequest(apiContext, next);
	return await Promise.resolve(middlewarePromise).then(async (value) => {
		if (nextCalled) {
			/**
			* Then we check if a value is returned. If so, we need to return the value returned by the
			* middleware.
			* e.g.
			* ```js
			* 	const response = await next();
			* 	const new Response(null, { status: 500, headers: response.headers });
			* ```
			*/
			if (typeof value !== "undefined") {
				if (value instanceof Response === false) throw new AstroError(MiddlewareNotAResponse);
				return value;
			} else if (responseFunctionPromise) return responseFunctionPromise;
			else throw new AstroError(MiddlewareNotAResponse);
		} else if (typeof value === "undefined")
 /**
		* There might be cases where `next` isn't called and the middleware **must** return
		* something.
		*
		* If not thing is returned, then we raise an Astro error.
		*/
		throw new AstroError(MiddlewareNoDataOrNextCalled);
		else if (value instanceof Response === false) throw new AstroError(MiddlewareNotAResponse);
		else return value;
	});
}
// node_modules/astro/dist/core/middleware/load.js
var resolvedMiddleware = /* @__PURE__ */ new WeakMap();
var middlewareMemo = createAsyncManifestMemo(async (manifest) => {
	let handler;
	if (manifest.middleware) {
		const internalMiddlewares = [(await manifest.middleware()).onRequest ?? NOOP_MIDDLEWARE_FN];
		if (manifest.checkOrigin) internalMiddlewares.unshift(createOriginCheckMiddleware());
		handler = sequence(...internalMiddlewares);
	} else handler = NOOP_MIDDLEWARE_FN;
	resolvedMiddleware.set(manifest, handler);
	return handler;
});
/**
* Resolves the middleware from the manifest and returns the `onRequest`
* function (prefixed with the origin-check middleware when configured). If
* `onRequest` isn't there, it returns a no-op function.
*/
function getMiddleware(manifest) {
	return middlewareMemo.get(manifest);
}
// node_modules/astro/dist/core/middleware/astro-middleware.js
/**
* Runs Astro's middleware chain (origin check + user `onRequest`) for a
* single render, reading the composed middleware from the manifest and
* per-request data (componentInstance, slots, props, API contexts) off the
* supplied `FetchState`. The actual route dispatch (endpoint / redirect /
* page / fallback) is supplied by the caller as `renderRouteCallback` —
* typically `handlePages`.
*/
async function handleMiddleware(state, renderRouteCallback) {
	markFeatureUsed(state.manifest, FetchFeatures.middleware);
	await state.getProps();
	const apiContext = state.getAPIContext();
	state.counter++;
	if (state.counter === 4) return new Response("Loop Detected", {
		status: 508,
		statusText: "Astro detected a loop where you tried to call the rewriting logic more than four times."
	});
	const next = async (ctx, payload) => {
		if (payload) {
			state.logger.debug("router", "Called rewriting to:", payload);
			applyRewriteToState(state, payload, await getEnvironment(state.manifest).tryRewrite(state.manifest, payload, state.request));
		}
		return renderRouteCallback(state, ctx);
	};
	let response;
	if (state.skipMiddleware) response = await next(apiContext);
	else {
		const middleware = await getMiddleware(state.manifest);
		response = await callMiddleware(sequence(middleware), apiContext, next);
	}
	attachCookiesToResponse(response, state.cookies);
	state.response = response;
	return response;
}
// node_modules/astro/dist/core/util/normalized-url.js
/**
* Creates a normalized URL from a request URL string.
* Decodes and validates the pathname, collapses duplicate slashes.
*/
function createNormalizedUrl(requestUrl) {
	return normalizeUrl(new URL(requestUrl));
}
/**
* Assigns `url.pathname` only when the value differs.
* The setter re-parses the whole URL, so a no-op write is still expensive.
*/
function setPathname(url, pathname) {
	if (url.pathname !== pathname) url.pathname = pathname;
}
/**
* Normalizes an already-parsed URL in place: decodes and validates the
* pathname, collapses duplicate slashes. Returns the same URL object.
*
* Collapse runs after the decode is written back: the pathname setter
* rewrites `\` to `/`, so a decoded backslash only becomes `//` once assigned.
*/
function normalizeUrl(url) {
	try {
		setPathname(url, validateAndDecodePathname(url.pathname));
	} catch {
		try {
			setPathname(url, decodeURI(url.pathname));
		} catch {}
	}
	setPathname(url, collapseDuplicateSlashes(url.pathname));
	return url;
}
// node_modules/astro/dist/core/rewrites/handler.js
/**
* Validates and applies a rewrite target to the given `FetchState`.
*
* - Validates that SSR→prerender rewrites are not attempted (except
*   for i18n fallback routes).
* - Mutates `state` to reflect the new route: request, URL, cookies,
*   params, pathname, component instance, etc.
* - Invalidates cached API contexts so they're re-derived from the
*   new route.
*
* Called by both `executeRewrite()` (user-triggered `Astro.rewrite`)
* and `handleMiddleware` (middleware `next(payload)`).
*/
function applyRewriteToState(state, payload, { routeData, componentInstance, newUrl, pathname }, { mergeCookies = false } = {}) {
	const oldPathname = state.pathname;
	const isI18nFallback = routeData.fallbackRoutes && routeData.fallbackRoutes.length > 0;
	if (state.manifest.serverLike && !state.routeData.prerender && routeData.prerender && !isI18nFallback) throw new AstroError({
		...ForbiddenRewrite,
		message: ForbiddenRewrite.message(state.pathname, pathname, routeData.component),
		hint: ForbiddenRewrite.hint(routeData.component)
	});
	state.routeData = routeData;
	state.componentInstance = componentInstance;
	if (payload instanceof Request) state.request = payload;
	else state.request = copyRequest(newUrl, state.request, routeData.prerender, state.logger, state.routeData.route);
	state.url = createNormalizedUrl(state.request.url);
	if (mergeCookies) {
		const newCookies = new AstroCookies(state.request, state.logger);
		if (state.cookies) newCookies.merge(state.cookies);
		state.cookies = newCookies;
	}
	state.params = getParams(routeData, pathname);
	state.pathname = pathname;
	state.isRewriting = true;
	state.status = 200;
	setOriginPathname(state.request, oldPathname, state.manifest.trailingSlash, state.manifest.buildFormat);
	state.invalidateContexts();
}
/**
* Executes a user-triggered rewrite (`Astro.rewrite(...)` /
* `ctx.rewrite(...)`) against a `FetchState`. Resolves the rewrite
* target via the environment's `tryRewrite`, validates it, mutates the
* `FetchState` to reflect the new route, and re-runs the middleware
* and page dispatch to produce the new response.
*/
async function executeRewrite(state, payload) {
	state.logger.debug("router", "Calling rewrite: ", payload);
	applyRewriteToState(state, payload, await getEnvironment(state.manifest).tryRewrite(state.manifest, payload, state.request), { mergeCookies: true });
	return handleMiddleware(state, handlePages);
}
// node_modules/astro/dist/core/i18n/domain.js
/**
* For domain-based i18n routing strategies, derives the locale-prefixed
* pathname from the request's `Host` header rather than its URL. For example,
* a request for `/foo` served from `https://example.fr` resolves to `/fr/foo`.
*
* Returns `undefined` when the strategy isn't domain-based or the host isn't
* mapped to a locale — in which case normal pathname routing applies.
*
*/
function computePathnameFromDomain(request, url, i18n, base, trailingSlash, allowedDomains, logger, pathnameFromRequest) {
	let pathname = void 0;
	if (i18n && (i18n.strategy === "domains-prefix-always" || i18n.strategy === "domains-prefix-other-locales" || i18n.strategy === "domains-prefix-always-no-redirect")) {
		const requestHost = request.headers.get("Host") ?? void 0;
		const validated = validateForwardedHeaders(getFirstForwardedValue$1(request.headers.get("X-Forwarded-Proto") ?? void 0), getFirstForwardedValue$1(request.headers.get("X-Forwarded-Host") ?? void 0), getFirstForwardedValue$1(request.headers.get("X-Forwarded-Port") ?? void 0), allowedDomains, {
			protocol: url.protocol.slice(0, -1),
			host: requestHost ?? url.host
		});
		const protocol = validated.protocol ? `${validated.protocol}:` : url.protocol;
		const validatedRequestHost = allowedDomains?.length ? validateHost(requestHost, protocol.slice(0, -1), allowedDomains) : requestHost;
		const host = validated.host ?? validatedRequestHost;
		if (host && protocol) try {
			let locale;
			const hostAsUrl = new URL(`${protocol}//${host}`);
			if (hostAsUrl.username || hostAsUrl.password) return;
			hostAsUrl.port = "";
			for (const [domainKey, localeValue] of Object.entries(i18n.domainLookupTable)) {
				const domainKeyAsUrl = new URL(domainKey);
				if (hostAsUrl.host === domainKeyAsUrl.host && hostAsUrl.protocol === domainKeyAsUrl.protocol) {
					locale = localeValue;
					break;
				}
			}
			if (locale) {
				const requestPathname = pathnameFromRequest ?? stripRequestBase(url.pathname, base);
				pathname = prependForwardSlash(joinPaths(normalizeTheLocale(locale), requestPathname));
				if (trailingSlash === "always") pathname = appendForwardSlash(pathname);
				else if (trailingSlash === "never") pathname = removeTrailingForwardSlash(pathname);
				else if (url.pathname.endsWith("/")) pathname = appendForwardSlash(pathname);
			}
		} catch (e) {
			logger.error("router", `Astro tried to parse ${protocol}//${host} as an URL, but it threw a parsing error. Check the X-Forwarded-Host and X-Forwarded-Proto headers.`);
			logger.error("router", `Error: ${e}`);
		}
	}
	return pathname;
}
// node_modules/astro/dist/core/manifest/derived.js
var sites = createManifestMemo((manifest) => manifest.site ? new URL(manifest.site) : void 0);
/** The manifest's `site` as a `URL` (used for `Astro.site`). */
function getSite(manifest) {
	return sites.get(manifest);
}
// node_modules/astro/dist/core/server-islands/mappings.js
/**
* The server-island mappings for a manifest. Deliberately NOT memoized: the
* manifest thunk is a module import, which is cheap.
*/
async function getServerIslands(manifest) {
	if (manifest.serverIslandMappings) return manifest.serverIslandMappings();
	return {
		serverIslandMap: /* @__PURE__ */ new Map(),
		serverIslandNameMap: /* @__PURE__ */ new Map()
	};
}
// node_modules/astro/dist/core/fetch/fetch-state.js
var slotValuesSymbol = Symbol("astro.slotValues");
/**
* Retrieves the `FetchState` stashed on an `APIContext` by
* `FetchState.getAPIContext()`. Throws if not found — this indicates
* the context was not created through Astro's request pipeline.
*/
function getFetchStateFromAPIContext(context) {
	const state = context[fetchStateSymbol];
	if (!state) throw new Error("FetchState not found on APIContext. This is an internal error — the context was not created through Astro's request pipeline.");
	return state;
}
/**
* External `<link href>` / `<script src>` entries are stored with empty
* `children`. Hashing that empty string puts the SHA of `''` in CSP and
* disables `'unsafe-inline'` for that directive.
*/
function isInlineCspHeadContent(element) {
	if (!element.children) return false;
	const props = element.props ?? {};
	return props.href == null && props.src == null;
}
/**
* Holds per-request state as it flows through the handler pipeline.
*
* **This class is user-facing** via `astro/fetch` and `astro/hono`.
* The {@link AstroFetchState} interface defines the stable public
* surface. Members not on that interface are internal and
* may change without notice.
*
* Performance note: fields on this class are plain properties — ES
* private fields (`#foo`) have a non-zero per-access cost in V8
* which is measurable on the hot render path, so `#` is used only
* for rarely-accessed memoized caches and Maps.
*/
var FetchState = class {
	/** The manifest — the single ambient source of static, build-time data. */
	manifest;
	/** The manifest's identity-stable logger, captured once at construction. */
	logger;
	/**
	* Whether page renders stream. From the facade hooks on the fast path,
	* else the environment's default.
	*/
	streaming;
	/**
	* Internal facade hook: late-bound `app.renderError` dispatch. Undefined on
	* bare and custom-handler paths — those fall through to the environment's
	* error strategy (`renderErrorPage`).
	*/
	renderError;
	/**
	* Internal facade hook: late-bound `app.logThisRequest` dispatch. Undefined
	* on bare and custom-handler paths — those fall through to the
	* environment's `logRequest` behavior.
	*/
	logRequest;
	/**
	* The request to render. Mutated during rewrites so subsequent renders
	* see the rewritten URL.
	*/
	request;
	routeData;
	/**
	* The pathname to use for routing and rendering. Starts out as the raw,
	* base-stripped, decoded pathname from the request. May be further
	* normalized by `handleRequest` after routeData is known (in dev, when
	* the matched route has no `.html` extension, `.html` / `/index.html`
	* suffixes are stripped).
	*/
	pathname;
	/** Resolved render options (addCookieHeader, clientAddress, locals, etc.). */
	renderOptions;
	/** When the request started, used to log duration. */
	timeStart;
	/**
	* The route's loaded component module. Set before middleware runs; may
	* be swapped during in-flight rewrites from inside the middleware chain.
	*/
	componentInstance;
	/**
	* Slot overrides supplied by the container API. `undefined` for HTTP
	* requests — `PagesHandler` coalesces to `{}` on read so we don't
	* allocate an empty object per request.
	*/
	slots;
	/**
	* The `Response` produced by handlers, if any. Set after page
	* rendering or middleware completes.
	*/
	response;
	/** Explicitly assigned status; `undefined` until a caller sets one. */
	#status;
	/**
	* Default HTTP status for the rendered response. Callers override
	* before rendering runs (e.g. `handleRequest` sets this from
	* `BaseApp.getDefaultStatusCode`; error handlers set `404` / `500`).
	* Reads `200` until assigned.
	*/
	get status() {
		return this.#status ?? 200;
	}
	set status(value) {
		this.#status = value;
	}
	/**
	* Sets `status` from the matched route (see `getDefaultStatusCode`)
	* unless a caller already assigned one.
	*/
	applyDefaultStatus() {
		if (this.#status === void 0 && this.routeData) this.#status = getDefaultStatusCode(this.manifest, this.routeData, this.pathname);
	}
	/** Whether user middleware should be skipped for this request. */
	skipMiddleware = false;
	/**
	* Set to `true` when the request path was encoded too many times to fully
	* decode, or is not valid percent-encoded UTF-8 (see
	* {@link validateAndDecodePathname}). These requests are rejected with a
	* `400` before middleware or routing run.
	*/
	invalidEncoding = false;
	/** A flag that tells the render content if the rewriting was triggered. */
	isRewriting = false;
	/** A safety net in case of loops (rewrite counter). */
	counter = 0;
	/** Cookies for this request. Created lazily on first access. */
	cookies;
	/** Route params derived from routeData + pathname. Computed lazily. */
	#params;
	get params() {
		if (!this.#params && this.routeData) this.#params = getParams(this.routeData, this.pathname);
		return this.#params;
	}
	set params(value) {
		this.#params = value;
	}
	/** Normalized URL for this request. */
	url;
	/** Client address for this request. */
	clientAddress;
	/** Whether this is a partial render (container API). */
	partial;
	/** Internal metadata about the current response route type. */
	responseRouteType;
	/** Internal flag to prevent rerouting this response to an error page. */
	skipErrorReroute = false;
	/** Whether to inject CSP meta tags. */
	shouldInjectCspMetaTags;
	/** Request-scoped locals object, shared with user middleware. */
	locals = {};
	/**
	* Memoized `props` (see `getProps`). `null` means "not yet computed"
	* — using `null` (rather than `undefined`) keeps the hidden class
	* stable and distinct from a valid-but-empty result.
	*/
	props = null;
	/** Memoized `ActionAPIContext` (see `getActionAPIContext`). */
	actionApiContext = null;
	/** Memoized `APIContext` (see `getAPIContext`). */
	apiContext = null;
	/** Registered context providers keyed by name. Lazy-initialized on first provide(). */
	#providers;
	/** Cached values from resolved providers. Lazy-initialized on first resolve(). */
	#providersResolvedValues;
	/** Cached promise for lazy component instance loading. */
	#componentInstancePromise;
	/** SSR result for the current page render. */
	result;
	/** Initial props (from container/error handler). */
	initialProps = {};
	/** Memoized Astro page partial. */
	#astroPagePartial;
	/**
	* Locale-prefixed pathname derived from the Host header for domain-based
	* i18n routing (e.g. `/en/boats/1/foo`), or `undefined` when the request
	* isn't served from a locale-mapped domain. When set, `this.pathname` is
	* derived from it so locale/param resolution match the route pattern.
	*/
	#domainPathname;
	/** Memoized current locale. */
	#currentLocale;
	/** Memoized preferred locale. */
	#preferredLocale;
	/** Memoized preferred locale list. */
	#preferredLocaleList;
	constructor(manifest, request, options, hooks) {
		this.manifest = manifest;
		this.logger = getLogger(manifest);
		this.streaming = hooks?.streaming ?? getEnvironment(manifest).defaultStreaming(manifest);
		this.renderError = hooks?.renderError;
		this.logRequest = hooks?.logRequest;
		this.request = request;
		options ??= getRenderOptions(request);
		this.routeData = options?.routeData;
		const self = this;
		this.renderOptions = {
			...options ?? {
				addCookieHeader: false,
				clientAddress: void 0,
				prerenderedErrorPageFetch: fetch,
				routeData: void 0,
				waitUntil: void 0
			},
			get locals() {
				return self.locals;
			}
		};
		this.componentInstance = void 0;
		this.slots = void 0;
		const url = new URL(request.url);
		const publicPathname = this.#normalizePathname(url.pathname);
		const pathname = this.#computePathname(publicPathname);
		setPathname(url, publicPathname);
		setPathname(url, collapseDuplicateSlashes(url.pathname));
		const domainPathname = computePathnameFromDomain(request, url, manifest.i18n, manifest.base, manifest.trailingSlash, manifest.allowedDomains, this.logger, pathname);
		if (domainPathname) {
			this.#domainPathname = domainPathname;
			this.pathname = domainPathname;
		} else this.pathname = pathname;
		this.timeStart = performance.now();
		this.clientAddress = options?.clientAddress;
		this.locals = options?.locals ?? {};
		this.url = url;
		this.cookies = new AstroCookies(request, this.logger);
		if (manifest.allowedDomains && manifest.allowedDomains.length > 0 && !this.routeData?.prerender) this.#applyForwardedHeaders();
		if (!Reflect.get(this.request, originPathnameSymbol)) setOriginPathname(this.request, this.pathname, manifest.trailingSlash, manifest.buildFormat);
		this.#resolveRouteData();
	}
	/**
	* Triggers a rewrite. Delegates to the rewrites handler module.
	*/
	rewrite(payload) {
		return executeRewrite(this, payload);
	}
	/**
	* Creates the SSR result for the current page render.
	*/
	async createResult(mod, ctx) {
		const manifest = this.manifest;
		const env = getEnvironment(manifest);
		const { clientDirectives, inlinedScripts, compressHTML } = manifest;
		const renderers = env.getRenderers(manifest);
		const resolve = (specifier) => env.resolve(manifest, specifier);
		const routeData = this.routeData;
		const { links, scripts, styles } = await env.headElements(manifest, routeData);
		const extraStyleHashes = [];
		const extraScriptHashes = [];
		const shouldInjectCspMetaTags = this.shouldInjectCspMetaTags ?? manifest.shouldInjectCspMetaTags;
		const cspAlgorithm = manifest.csp?.algorithm ?? "SHA-256";
		if (shouldInjectCspMetaTags) {
			for (const style of styles) {
				if (!isInlineCspHeadContent(style)) continue;
				extraStyleHashes.push(await generateCspDigest(style.children, cspAlgorithm));
			}
			for (const script of scripts) {
				if (!isInlineCspHeadContent(script)) continue;
				extraScriptHashes.push(await generateCspDigest(script.children, cspAlgorithm));
			}
		}
		const componentMetadata = await env.componentMetadata(manifest, routeData) ?? manifest.componentMetadata;
		const headers = new Headers({ "Content-Type": "text/html" });
		const partial = typeof this.partial === "boolean" ? this.partial : Boolean(mod.partial);
		const actionResult = hasActionPayload(this.locals) ? deserializeActionResult(this.locals._actionPayload.actionResult) : void 0;
		const status = this.status;
		const response = {
			status: actionResult?.error ? actionResult?.error.status : status,
			statusText: actionResult?.error ? actionResult?.error.type : "OK",
			get headers() {
				return headers;
			},
			set headers(_) {
				throw new AstroError(AstroResponseHeadersReassigned);
			}
		};
		const state = this;
		const result = {
			base: manifest.base,
			serverIslandRoutePrefix: manifest.serverIslandRoutePrefix,
			userAssetsBase: manifest.userAssetsBase,
			cancelled: false,
			clientDirectives,
			inlinedScripts,
			componentMetadata,
			compressHTML,
			cookies: this.cookies,
			createAstro: (props, slots) => state.createAstro(result, props, slots, ctx),
			links,
			params: this.params,
			partial,
			pathname: this.pathname,
			logger: env.logsStreamErrors ? astroToRuntimeLogger(this.logger) : void 0,
			renderers,
			resolve,
			response,
			request: this.request,
			scripts,
			styles,
			actionResult,
			async getServerIslandNameMap() {
				return (await getServerIslands(manifest)).serverIslandNameMap ?? /* @__PURE__ */ new Map();
			},
			key: manifest.key,
			trailingSlash: manifest.trailingSlash,
			_metadata: {
				hasHydrationScript: false,
				rendererSpecificHydrationScripts: /* @__PURE__ */ new Set(),
				hasRenderedHead: false,
				renderedScripts: /* @__PURE__ */ new Set(),
				hasDirectives: /* @__PURE__ */ new Set(),
				hasRenderedServerIslandRuntime: false,
				headInTree: false,
				extraHead: [],
				extraStyleHashes,
				extraScriptHashes,
				propagators: /* @__PURE__ */ new Set(),
				routeHasPropagation: false,
				pendingSlotEvaluations: [],
				templateDepth: 0
			},
			cspDestination: manifest.csp?.cspDestination ?? (routeData.prerender ? "meta" : "header"),
			shouldInjectCspMetaTags,
			cspAlgorithm,
			directives: manifest.csp?.directives ? [...manifest.csp.directives] : [],
			scriptHashes: manifest.csp?.scriptHashes ? [...manifest.csp.scriptHashes] : [],
			scriptResources: manifest.csp?.scriptResources ? [...manifest.csp.scriptResources] : [],
			styleHashes: manifest.csp?.styleHashes ? [...manifest.csp.styleHashes] : [],
			styleResources: manifest.csp?.styleResources ? [...manifest.csp.styleResources] : [],
			isStrictDynamic: manifest.csp?.isStrictDynamic ?? false,
			scriptDirective: {
				resources: manifest.csp?.scriptDirective ? [...manifest.csp.scriptDirective.resources] : [],
				hashes: manifest.csp?.scriptDirective ? [...manifest.csp.scriptDirective.hashes] : [],
				strictDynamic: manifest.csp?.scriptDirective?.strictDynamic ?? false
			},
			styleDirective: {
				resources: manifest.csp?.styleDirective ? [...manifest.csp.styleDirective.resources] : [],
				hashes: manifest.csp?.styleDirective ? [...manifest.csp.styleDirective.hashes] : []
			},
			speculationRulesContent: manifest.csp?.speculationRulesContent,
			importMapContent: manifest.csp?.importMapContent,
			internalFetchHeaders: manifest.internalFetchHeaders
		};
		this.result = result;
		return result;
	}
	/**
	* Creates the Astro global object for a component render.
	*/
	createAstro(result, props, slotValues, apiContext) {
		let astroPagePartial;
		if (this.isRewriting) this.#astroPagePartial = this.createAstroPagePartial(result, apiContext);
		this.#astroPagePartial ??= this.createAstroPagePartial(result, apiContext);
		astroPagePartial = this.#astroPagePartial;
		const Astro = Object.create(astroPagePartial);
		Astro.props = props;
		Astro.self = null;
		Astro[slotValuesSymbol] = slotValues;
		return Astro;
	}
	/**
	* Creates the Astro page-level partial (prototype for Astro global).
	*/
	createAstroPagePartial(result, apiContext) {
		const state = this;
		const { cookies, locals, params, logger, url } = this;
		const { response } = result;
		const redirect = (path, status = 302) => {
			if (state.request[responseSentSymbol$1]) throw new AstroError({ ...ResponseSentError });
			return new Response(null, {
				status,
				headers: { Location: path }
			});
		};
		const rewrite = async (reroutePayload) => {
			return await state.rewrite(reroutePayload);
		};
		const callAction = createCallAction(apiContext);
		const partial = {
			generator: ASTRO_GENERATOR,
			routePattern: this.routeData.route,
			isPrerendered: this.routeData.prerender,
			cookies,
			get slots() {
				const slotsByAstro = result._metadata.slotsByAstro ??= /* @__PURE__ */ new WeakMap();
				let slots = slotsByAstro.get(this);
				if (slots === void 0) {
					slots = new Slots(result, this[slotValuesSymbol] ?? null, logger);
					slotsByAstro.set(this, slots);
				}
				return slots;
			},
			get clientAddress() {
				return state.getClientAddress();
			},
			get currentLocale() {
				return state.computeCurrentLocale();
			},
			params,
			get preferredLocale() {
				return state.computePreferredLocale();
			},
			get preferredLocaleList() {
				return state.computePreferredLocaleList();
			},
			locals,
			redirect,
			rewrite,
			request: this.request,
			response,
			site: getSite(this.manifest),
			getActionResult: createGetActionResult(locals),
			get callAction() {
				return callAction;
			},
			url,
			get originPathname() {
				return getOriginPathname(state.request);
			},
			get csp() {
				return state.getCsp();
			},
			get logger() {
				return astroToRuntimeLogger(logger);
			}
		};
		this.defineProviderGetters(partial);
		return partial;
	}
	getClientAddress() {
		const { clientAddress } = this;
		const routeData = this.routeData;
		if (routeData.prerender) throw new AstroError({
			...PrerenderClientAddressNotAvailable,
			message: PrerenderClientAddressNotAvailable.message(routeData.component)
		});
		if (clientAddress) return clientAddress;
		if (this.manifest.adapterName) throw new AstroError({
			...ClientAddressNotAvailable,
			message: ClientAddressNotAvailable.message(this.manifest.adapterName)
		});
		throw new AstroError(StaticClientAddressNotAvailable);
	}
	getCookies() {
		return this.cookies;
	}
	getCsp() {
		const state = this;
		if (!this.manifest.csp) {
			if (getEnvironment(this.manifest).runtimeMode === "production") this.logger.warn("csp", `context.csp was used when rendering the route ${colors.green(state.routeData.route)}, but CSP was not configured. For more information, see https://docs.astro.build/en/reference/configuration-reference/#securitycsp`);
			return;
		}
		const warnedFallback = /* @__PURE__ */ new Set();
		const warnFallback = (family, kind) => {
			if (kind === "default" || !state.result) return;
			const defaultResources = (family === "script" ? state.result.scriptDirective : state.result.styleDirective).resources.map(normalizeCspResourceEntry).filter((entry) => entry.kind === "default").map((entry) => entry.resource);
			if (defaultResources.length === 0) return;
			const key = `${family}:${kind}`;
			if (warnedFallback.has(key)) return;
			warnedFallback.add(key);
			const general = `${family}-src`;
			const specific = `${general}-${kind === "element" ? "elem" : "attr"}`;
			state.logger.warn("csp", `A resource was added to \`${specific}\`, but \`${general}\` also defines custom resources (${defaultResources.join(" ")}). Because \`${specific}\` overrides \`${general}\` for its scope (browsers do not fall back), those resources will not apply there. Add them to \`${specific}\` as well if needed.`);
		};
		return {
			insertDirective(payload) {
				if (state.result) state.result.directives = pushDirective(state.result.directives, payload);
			},
			insertScriptResource(payload) {
				if (!state.result) return;
				warnFallback("script", normalizeCspResourceEntry(payload).kind);
				state.result.scriptDirective.resources.push(payload);
			},
			insertStyleResource(payload) {
				if (!state.result) return;
				warnFallback("style", normalizeCspResourceEntry(payload).kind);
				state.result.styleDirective.resources.push(payload);
			},
			insertStyleHash(payload) {
				state.result?.styleDirective.hashes.push(payload);
			},
			insertScriptHash(payload) {
				state.result?.scriptDirective.hashes.push(payload);
			}
		};
	}
	computeCurrentLocale() {
		const { url, manifest: { i18n }, routeData } = this;
		if (!i18n || !routeData) return;
		const { defaultLocale, locales, strategy } = i18n;
		const fallbackTo = strategy === "pathname-prefix-other-locales" || strategy === "domains-prefix-other-locales" ? defaultLocale : void 0;
		if (this.#currentLocale) return this.#currentLocale;
		let computedLocale;
		if (isRouteServerIsland(routeData)) {
			let referer = this.request.headers.get("referer");
			if (referer) {
				if (URL.canParse(referer)) referer = new URL(referer).pathname;
				computedLocale = computeCurrentLocale(referer, locales, defaultLocale);
			}
		} else {
			let pathname = routeData.pathname;
			if (this.#domainPathname) pathname = this.pathname;
			else if (url && !routeData.pattern.test(url.pathname)) {
				for (const fallbackRoute of routeData.fallbackRoutes) if (fallbackRoute.pattern.test(url.pathname)) {
					pathname = fallbackRoute.pathname;
					break;
				}
			}
			pathname = pathname && !isRoute404or500(routeData) ? pathname : url.pathname ?? this.pathname;
			computedLocale = computeCurrentLocale(pathname, locales, defaultLocale);
			if (routeData.params.length > 0) {
				const localeFromParams = computeCurrentLocaleFromParams(this.params, locales);
				if (localeFromParams) computedLocale = localeFromParams;
			}
		}
		this.#currentLocale = computedLocale ?? fallbackTo;
		return this.#currentLocale;
	}
	computePreferredLocale() {
		const { manifest: { i18n }, request } = this;
		if (!i18n) return;
		return this.#preferredLocale ??= computePreferredLocale(request, i18n.locales);
	}
	computePreferredLocaleList() {
		const { manifest: { i18n }, request } = this;
		if (!i18n) return;
		return this.#preferredLocaleList ??= computePreferredLocaleList(request, i18n.locales);
	}
	/**
	* Lazily loads the route's component module. Returns the cached
	* instance if already loaded. The promise is cached so concurrent
	* callers share the same load.
	*/
	async loadComponentInstance() {
		if (this.componentInstance) return this.componentInstance;
		if (this.#componentInstancePromise) return this.#componentInstancePromise;
		this.#componentInstancePromise = getEnvironment(this.manifest).getComponentByRoute(this.manifest, this.routeData).then((mod) => {
			this.componentInstance = mod;
			return mod;
		});
		return this.#componentInstancePromise;
	}
	/**
	* Registers a context provider under the given key. Handlers call
	* this to contribute values to the request context (e.g. sessions).
	* The `create` factory is called lazily on the first `resolve(key)`.
	*/
	provide(key, provider) {
		(this.#providers ??= /* @__PURE__ */ new Map()).set(key, provider);
	}
	/**
	* Lazily resolves a provider registered under `key`. Calls
	* `provider.create()` on first access and caches the result.
	* Returns `undefined` if no provider was registered for the key.
	*/
	resolve(key) {
		if (this.#providersResolvedValues?.has(key)) return this.#providersResolvedValues.get(key);
		const provider = this.#providers?.get(key);
		if (!provider) return void 0;
		const value = provider.create();
		(this.#providersResolvedValues ??= /* @__PURE__ */ new Map()).set(key, value);
		return value;
	}
	/**
	* Runs all registered `finalize` callbacks. Should be called after
	* the response is produced, typically in a `finally` block.
	*
	* Returns synchronously (no promise allocation) when nothing needs
	* finalizing — important for the hot path where sessions are not used.
	*/
	finalizeAll() {
		if (!this.#providersResolvedValues || this.#providersResolvedValues.size === 0) return;
		let chain;
		for (const [key, provider] of this.#providers) if (provider.finalize && this.#providersResolvedValues.has(key)) {
			const result = provider.finalize(this.#providersResolvedValues.get(key));
			if (result) chain = chain ? chain.then(() => result) : result;
		}
		return chain;
	}
	/**
	* Adds lazy getters to `target` for each registered provider key.
	* Used by context creation (APIContext, Astro global) so that
	* provider values like `session` and `cache` appear as properties
	* without hard-coding the keys.
	*
	* Always defines a `session` getter (returning `undefined` when no
	* provider is registered) so `ctx.session` / `Astro.session` is a
	* present property regardless of whether the sessions handler was
	* included in the pipeline.
	*/
	defineProviderGetters(target) {
		const state = this;
		if (this.#providers) for (const key of this.#providers.keys()) Object.defineProperty(target, key, {
			get: () => state.resolve(key),
			enumerable: true,
			configurable: true
		});
		if (!this.#providers?.has("session")) {
			let warned = false;
			Object.defineProperty(target, "session", {
				get() {
					if (!warned) {
						warned = true;
						state.logger.warn("session", "`Astro.session` was accessed but no session storage is configured. Either configure the storage manually or use an adapter that provides session storage. For more information, see https://docs.astro.build/en/guides/sessions/");
					}
				},
				enumerable: true,
				configurable: true
			});
		}
	}
	/**
	* Resolves the route to use for this request and stores it on
	* `this.routeData`. If the adapter (or the dev server) provided a
	* `routeData` via render options it's already set and this is a
	* no-op. Otherwise we use the app's synchronous route matcher and
	* fall back to a `404.astro` route so middleware can still run.
	*
	* Called eagerly from the constructor so individual handlers
	* (actions, pages, middleware, etc.) always see a resolved route
	* without the caller needing an extra setup step.
	*
	* Once routeData is known, finalizes `this.pathname`: in dev, if the
	* matched route has no `.html` extension, strip `.html` / `/index.html`
	* suffixes so the rendering pipeline sees the canonical pathname.
	*/
	/**
	* Strip `.html` / `/index.html` suffixes from the pathname so the
	* rendering pipeline sees the canonical route path. Only applies to
	* page routes where `.html` is framework-injected. Endpoint routes
	* preserve `.html` because any such suffix is user-provided (e.g.
	* from `getStaticPaths` params). Skipped when the matched route
	* itself has an `.html` extension in its definition.
	*/
	#stripHtmlExtension() {
		if (this.routeData && this.routeData.type === "page" && !routeHasHtmlExtension(this.routeData)) {
			const original = this.pathname;
			this.pathname = this.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
			if (this.manifest.trailingSlash === "always" && this.pathname !== "" && !this.pathname.endsWith("/")) this.pathname += "/";
			if (this.pathname !== original && this.routeData.pattern.test(original) && !this.routeData.pattern.test(this.pathname)) this.pathname = original;
		}
	}
	#resolveRouteData() {
		if (this.routeData) {
			this.#stripHtmlExtension();
			return;
		}
		const matched = matchRoute(this.manifest, this.pathname);
		if (matched && matched.prerender && this.manifest.serverLike) {
			if (matched.params.length > 0) {
				const allMatches = matchAllRoutes(this.manifest, this.pathname);
				this.routeData = allMatches.find((r) => !r.prerender);
			} else this.routeData = void 0;
		} else this.routeData = matched;
		this.logger.debug("router", "Astro matched the following route for " + this.request.url);
		this.logger.debug("router", "RouteData:\n" + this.routeData);
		if (!this.routeData) {
			const custom404 = getCustom404Route(getRouteTable(this.manifest));
			if (custom404 && !custom404.prerender) this.routeData = custom404;
		}
		if (!this.routeData) {
			this.logger.debug("router", "Astro hasn't found routes that match " + this.request.url);
			this.logger.debug("router", "Here's the available routes:\n", getRouteTable(this.manifest));
			return;
		}
		this.#stripHtmlExtension();
	}
	/**
	* Strips the manifest's base from a normalized request pathname and prepends
	* a forward slash.
	*
	* Mirrors `BaseApp.removeBase`: the router matches against this stripped path
	* while middleware reads the un-stripped `context.url.pathname`, so both must
	* strip the base identically.
	*/
	#computePathname(normalizedPathname) {
		return prependForwardSlash(stripRequestBase(normalizedPathname, this.manifest.base));
	}
	/**
	* Decodes and normalizes the public request pathname before deriving the
	* separate pathname used for route matching.
	*/
	#normalizePathname(pathname) {
		try {
			pathname = validateAndDecodePathname(pathname);
		} catch {
			this.invalidEncoding = true;
		}
		return collapseDuplicateSlashes(pathname);
	}
	/**
	* Reads X-Forwarded-Proto, X-Forwarded-Host, and X-Forwarded-Port
	* from the request headers, validates them against the manifest's
	* `allowedDomains`, and updates `this.url` accordingly. Also resolves
	* `clientAddress` from X-Forwarded-For when the host is trusted.
	*
	* Only called when `allowedDomains` is configured — without it,
	* forwarded headers are never trusted.
	*/
	#applyForwardedHeaders() {
		const headers = this.request.headers;
		const allowedDomains = this.manifest.allowedDomains;
		const validated = validateForwardedHeaders(getFirstForwardedValue$1(headers.get("x-forwarded-proto") ?? void 0), getFirstForwardedValue$1(headers.get("x-forwarded-host") ?? void 0), getFirstForwardedValue$1(headers.get("x-forwarded-port") ?? void 0), allowedDomains, {
			protocol: this.url.protocol.slice(0, -1),
			host: this.url.host
		});
		if (!validated.protocol && !validated.host && !validated.port) return;
		if (validated.protocol) this.url.protocol = validated.protocol + ":";
		if (validated.host) {
			const forwardedUrl = new URL(`${this.url.protocol}//${validated.host}`);
			this.url.hostname = forwardedUrl.hostname;
			this.url.port = forwardedUrl.port;
		}
		if (validated.port) this.url.port = validated.port;
		if (validated.host !== void 0 && !this.clientAddress) {
			const forwardedFor = getFirstForwardedValue$1(this.request.headers.get("x-forwarded-for") ?? void 0);
			if (forwardedFor) this.clientAddress = forwardedFor;
		}
		this.request = new Request(this.url, this.request);
	}
	/**
	* Returns the resolved `props` for this render, computing them lazily
	* from the route + component module on first access. If the
	* `initialProps` already carries user-supplied props (e.g. the
	* container API) those are used verbatim.
	*/
	async getProps() {
		if (this.props !== null) return this.props;
		if (Object.keys(this.initialProps).length > 0) {
			this.props = this.initialProps;
			return this.props;
		}
		const mod = await this.loadComponentInstance();
		this.props = await getProps({
			mod,
			routeData: this.routeData,
			routeCache: getRouteCache(this.manifest),
			pathname: this.pathname,
			logger: this.logger,
			serverLike: this.manifest.serverLike,
			base: this.manifest.base,
			trailingSlash: this.manifest.trailingSlash
		});
		return this.props;
	}
	/**
	* Returns the `ActionAPIContext` for this render, creating it lazily.
	* Used by middleware, actions, and page dispatch.
	*/
	getActionAPIContext() {
		if (this.actionApiContext !== null) return this.actionApiContext;
		const state = this;
		const ctx = {
			get cookies() {
				return state.cookies;
			},
			routePattern: this.routeData.route,
			isPrerendered: this.routeData.prerender,
			get clientAddress() {
				return state.getClientAddress();
			},
			get currentLocale() {
				return state.computeCurrentLocale();
			},
			generator: ASTRO_GENERATOR,
			get locals() {
				return state.locals;
			},
			set locals(_) {
				throw new AstroError(LocalsReassigned);
			},
			params: this.params,
			get preferredLocale() {
				return state.computePreferredLocale();
			},
			get preferredLocaleList() {
				return state.computePreferredLocaleList();
			},
			request: this.request,
			site: getSite(this.manifest),
			url: this.url,
			get originPathname() {
				return getOriginPathname(state.request);
			},
			get csp() {
				return state.getCsp();
			},
			get logger() {
				return astroToRuntimeLogger(state.logger);
			}
		};
		this.defineProviderGetters(ctx);
		this.actionApiContext = ctx;
		return this.actionApiContext;
	}
	/**
	* Returns the `APIContext` for this render, creating it lazily from
	* the memoized props + action context.
	*
	* Called before `getProps()` has resolved, the context carries
	* `props: null` and is not memoized; the next call after `getProps()`
	* fills in `props` on the same object. Callers that read `props`
	* must await `getProps()` first.
	*/
	getAPIContext() {
		if (this.apiContext !== null) return this.apiContext;
		const actionApiContext = this.getActionAPIContext();
		const state = this;
		const redirect = (path, status = 302) => new Response(null, {
			status,
			headers: { Location: path }
		});
		const rewrite = async (reroutePayload) => {
			return await state.rewrite(reroutePayload);
		};
		actionApiContext[fetchStateSymbol] = this;
		const apiContext = Object.assign(actionApiContext, {
			props: this.props,
			redirect,
			rewrite,
			getActionResult: createGetActionResult(actionApiContext.locals),
			callAction: createCallAction(actionApiContext)
		});
		if (this.props !== null) this.apiContext = apiContext;
		return apiContext;
	}
	/**
	* Invalidates the cached `APIContext` so the next `getAPIContext()`
	* call re-derives it from the (possibly mutated) state. Used
	* after an in-flight rewrite swaps the route / request / params.
	*/
	invalidateContexts() {
		this.props = null;
		this.actionApiContext = null;
		this.apiContext = null;
	}
	resetResponseMetadata() {
		this.responseRouteType = void 0;
		this.skipErrorReroute = false;
	}
};
// node_modules/@astrojs/internal-helpers/dist/object.js
/**
* Keys that must be rejected when traversing object paths (e.g. dot-separated
* property lookups) to prevent prototype-pollution attacks.
*/
var FORBIDDEN_PATH_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
// node_modules/astro/dist/actions/noop-actions.js
var NOOP_ACTIONS_MOD = { server: {} };
// node_modules/astro/dist/actions/load.js
var actionsMemo = createAsyncManifestMemo(async (manifest) => manifest.actions ? await manifest.actions() : NOOP_ACTIONS_MOD);
/** Resolves the actions module from the manifest (a no-op module when none). */
function getActions(manifest) {
	return actionsMemo.get(manifest);
}
/**
* Looks up a single action handler by its dot-separated path.
*
* Each key of `path` must be encoded exactly as {@link encodeActionPathKey} encodes it.
*
* @throws {AstroError} `ActionNotFoundError` when no action exists at `path`, or when `path`
*   is not in that exact encoding.
* @throws {URIError} when a key is not valid percent-encoding.
*/
async function getAction(manifest, path) {
	const pathKeys = path.split(".").map((key) => decodeURIComponent(key));
	if (pathKeys.map(encodeActionPathKey).join(".") !== path) throw new AstroError({
		...ActionNotFoundError,
		message: ActionNotFoundError.message(path)
	});
	let { server } = await getActions(manifest);
	if (!server || !(typeof server === "object")) throw new TypeError(`Expected \`server\` export in actions file to be an object. Received ${typeof server}.`);
	for (const key of pathKeys) {
		if (typeof server === "function") throw new AstroError({
			...ActionNotFoundError,
			message: ActionNotFoundError.message(pathKeys.join("."))
		});
		if (FORBIDDEN_PATH_KEYS.has(key)) throw new AstroError({
			...ActionNotFoundError,
			message: ActionNotFoundError.message(pathKeys.join("."))
		});
		if (!Object.hasOwn(server, key)) throw new AstroError({
			...ActionNotFoundError,
			message: ActionNotFoundError.message(pathKeys.join("."))
		});
		server = server[key];
	}
	if (typeof server !== "function") throw new TypeError(`Expected handler for action ${pathKeys.join(".")} to be a function. Received ${typeof server}.`);
	return server;
}
// node_modules/astro/dist/actions/runtime/server.js
/**
* Access information about Action requests from middleware.
*/
function getActionContext(context) {
	const callerInfo = getCallerInfo(context);
	const actionResultAlreadySet = Boolean(context.locals._actionPayload);
	let action = void 0;
	if (callerInfo && context.request.method === "POST" && !actionResultAlreadySet) action = {
		calledFrom: callerInfo.from,
		name: callerInfo.name,
		handler: async () => {
			const { manifest } = getFetchStateFromAPIContext(context);
			const callerInfoName = shouldAppendForwardSlash(manifest.trailingSlash, manifest.buildFormat) ? removeTrailingForwardSlash(callerInfo.name) : callerInfo.name;
			let baseAction;
			try {
				baseAction = await getAction(manifest, callerInfoName);
			} catch (error) {
				if (error instanceof Error && "name" in error && typeof error.name === "string" && error.name === ActionNotFoundError.name) return {
					data: void 0,
					error: new ActionError({ code: "NOT_FOUND" })
				};
				if (error instanceof URIError) return {
					data: void 0,
					error: new ActionError({ code: "NOT_FOUND" })
				};
				throw error;
			}
			const bodySizeLimit = manifest.actionBodySizeLimit;
			let input;
			try {
				input = await parseRequestBody(context.request, bodySizeLimit);
			} catch (e) {
				if (e instanceof ActionError) return {
					data: void 0,
					error: e
				};
				if (e instanceof TypeError) return {
					data: void 0,
					error: new ActionError({ code: "UNSUPPORTED_MEDIA_TYPE" })
				};
				if (e instanceof SyntaxError) return {
					data: void 0,
					error: new ActionError({
						code: "BAD_REQUEST",
						message: "Invalid JSON request body"
					})
				};
				throw e;
			}
			const omitKeys = [
				"props",
				"getActionResult",
				"callAction",
				"redirect"
			];
			const actionAPIContext = Object.create(Object.getPrototypeOf(context), Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(context)).filter(([key]) => !omitKeys.includes(key))));
			Reflect.set(actionAPIContext, ACTION_API_CONTEXT_SYMBOL, true);
			return baseAction.bind(actionAPIContext)(input);
		}
	};
	function setActionResult(actionName, actionResult) {
		context.locals._actionPayload = {
			actionResult,
			actionName
		};
	}
	return {
		action,
		setActionResult,
		serializeActionResult,
		deserializeActionResult
	};
}
function getCallerInfo(ctx) {
	if (ctx.routePattern === "/_actions/[...path]") return {
		from: "rpc",
		name: new URL(ctx.request.url).pathname.replace(/^.*\/_actions\//, "")
	};
	const queryParam = ctx.url.searchParams.get(ACTION_QUERY_PARAMS.actionName);
	if (queryParam) return {
		from: "form",
		name: queryParam
	};
}
async function parseRequestBody(request, bodySizeLimit) {
	const contentType = request.headers.get("content-type");
	const contentLengthHeader = request.headers.get("content-length");
	const contentLength = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : void 0;
	const hasContentLength = typeof contentLength === "number" && Number.isFinite(contentLength);
	if (!contentType) return void 0;
	if (hasContentLength && contentLength > bodySizeLimit) throw new ActionError({
		code: "CONTENT_TOO_LARGE",
		message: `Request body exceeds ${bodySizeLimit} bytes`
	});
	try {
		if (hasContentType(contentType, formContentTypes)) {
			if (!hasContentLength) {
				const body = await readBodyWithLimit(request.clone(), bodySizeLimit);
				return await new Request(request.url, {
					method: request.method,
					headers: request.headers,
					body: toArrayBuffer(body)
				}).formData();
			}
			return await request.clone().formData();
		}
		if (hasContentType(contentType, ["application/json"])) {
			if (contentLength === 0) return void 0;
			if (!hasContentLength) {
				const body = await readBodyWithLimit(request.clone(), bodySizeLimit);
				if (body.byteLength === 0) return void 0;
				return JSON.parse(new TextDecoder().decode(body));
			}
			return await request.clone().json();
		}
	} catch (e) {
		if (e instanceof BodySizeLimitError) throw new ActionError({
			code: "CONTENT_TOO_LARGE",
			message: `Request body exceeds ${bodySizeLimit} bytes`
		});
		throw e;
	}
	throw new TypeError("Unsupported content type");
}
var ACTION_API_CONTEXT_SYMBOL = Symbol.for("astro.actionAPIContext");
var formContentTypes = ["application/x-www-form-urlencoded", "multipart/form-data"];
function hasContentType(contentType, expected) {
	const type = contentType.split(";")[0].toLowerCase();
	return expected.some((t) => type === t);
}
function serializeActionResult(res) {
	if (res.error) {
		if (Object.assign({
			"ASSETS_PREFIX": void 0,
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"PUBLIC_RECAPTCHA_SITE_KEY": "6LcAikcuAAAAAK-RHT1EHsE6YEUdOygtv6otFwJE",
			"PUBLIC_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_KWDlsrZnJKH-suGqlHGZ3A_SPEIw60g",
			"PUBLIC_SUPABASE_URL": "https://zrebnrelnijtkxbsnlny.supabase.co",
			"PUBLIC_TURNSTILE_SITE_KEY": "0x4AAAAAAGeLwXaSgo_dozHg",
			"SITE": "https://jaku.runs-at.dev",
			"SSR": true
		}, { OS: "Windows_NT" })?.DEV) actionResultErrorStack.set(res.error.stack);
		let body;
		if (res.error instanceof ActionInputError) body = {
			type: res.error.type,
			issues: res.error.issues,
			fields: res.error.fields
		};
		else body = {
			...res.error,
			message: res.error.message
		};
		return {
			type: "error",
			status: res.error.status,
			contentType: "application/json",
			body: JSON.stringify(body)
		};
	}
	if (res.data === void 0) return {
		type: "empty",
		status: 204
	};
	let body;
	try {
		body = stringify(res.data, { URL: (value) => value instanceof URL && value.href });
	} catch (e) {
		let hint = ActionsReturnedInvalidDataError.hint;
		if (res.data instanceof Response) hint = REDIRECT_STATUS_CODES.includes(res.data.status) ? "If you need to redirect when the action succeeds, trigger a redirect where the action is called. See the Actions guide for server and client redirect examples: https://docs.astro.build/en/guides/actions." : "If you need to return a Response object, try using a server endpoint instead. See https://docs.astro.build/en/guides/endpoints/#server-endpoints-api-routes";
		throw new AstroError({
			...ActionsReturnedInvalidDataError,
			message: ActionsReturnedInvalidDataError.message(String(e)),
			hint
		});
	}
	return {
		type: "data",
		status: 200,
		contentType: "application/json+devalue",
		body
	};
}
function toArrayBuffer(buffer) {
	const copy = new Uint8Array(buffer.byteLength);
	copy.set(buffer);
	return copy.buffer;
}
// node_modules/astro/dist/actions/handler.js
/**
* Handles Astro Action requests in both modes:
*
* - **RPC**: POST requests to `/_actions/<name>` (originating from the
*   generated JS client). Runs the action and returns the serialized result
*   as the response, so the caller can short-circuit rendering.
* - **Form**: POST requests with `?_action=<name>` targeting a page route
*   (originating from an HTML `<form action={actions.foo}>`). Runs the
*   action, stashes the result into `locals._actionPayload`, and returns
*   `undefined` so the caller continues to render the page.
*
* Non-action requests are a no-op (`undefined`).
*
* This handler is invoked at the bottom of the middleware chain, before
* page dispatch. That placement preserves the existing behavior where
* user middleware sees action requests and response finalization (cookies,
* sessions, etc.) runs around the action response.
*
* Expects the APIContext that is already being used by the render pipeline.
* Returns a `Response` when the action fully handles the request (RPC),
* or `undefined` when the caller should continue processing the request
* (form actions or non-action requests).
*/
function handleAction(apiContext, state) {
	markFeatureUsed(state.manifest, FetchFeatures.actions);
	const invalidEncodingResponse = rejectInvalidEncoding(state);
	if (invalidEncodingResponse) return Promise.resolve(invalidEncodingResponse);
	if (apiContext.isPrerendered) return;
	const { action, setActionResult } = getActionContext(apiContext);
	if (!action) return;
	if (state.manifest.checkOrigin && isForbiddenCrossOriginRequest(apiContext.request, apiContext.url, apiContext.isPrerendered)) return Promise.resolve(createCrossOriginForbiddenResponse(apiContext.request));
	return executeAction(action, setActionResult);
}
async function executeAction(action, setActionResult) {
	const serialized = serializeActionResult(await action.handler());
	if (action.calledFrom === "rpc") {
		if (serialized.type === "empty") return new Response(null, { status: serialized.status });
		return new Response(serialized.body, {
			status: serialized.status,
			headers: { "Content-Type": serialized.contentType }
		});
	}
	setActionResult(action.name, serialized);
}
// node_modules/astro/dist/core/routing/3xx.js
/**
* Generates a minimal HTML redirect page used for SSR redirects.
*/
function redirectTemplate({ status, absoluteLocation, relativeLocation, from }) {
	const delay = status === 302 ? 2 : 0;
	const rel = escape(String(relativeLocation));
	return `<!doctype html>
<title>Redirecting to: ${rel}</title>
<meta http-equiv="refresh" content="${delay};url=${rel}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${escape(String(absoluteLocation))}">
<body>
	<a href="${rel}">Redirecting ${from ? `from <code>${escape(from)}</code> ` : ""}to <code>${rel}</code></a>
</body>`;
}
// node_modules/astro/dist/core/routing/trailing-slash-handler.js
/**
* Handles trailing-slash normalization for incoming requests. If the
* request's pathname does not match the manifest's configured
* `trailingSlash` policy, a redirect `Response` is returned. Otherwise,
* returns `undefined` so the caller can continue processing the request.
* Paths encoded too many times to decode get a 400 instead of a redirect.
*/
function handleTrailingSlash(state) {
	const invalidEncodingResponse = rejectInvalidEncoding(state);
	if (invalidEncodingResponse) return invalidEncodingResponse;
	const url = new URL(state.request.url);
	const redirect = redirectTrailingSlash(state.manifest.trailingSlash, url.pathname);
	if (redirect === url.pathname) return;
	const addCookieHeader = state.renderOptions.addCookieHeader;
	const status = state.request.method === "GET" ? 301 : 308;
	const location = redirect + url.search;
	const response = new Response(redirectTemplate({
		status,
		relativeLocation: location,
		absoluteLocation: location,
		from: state.request.url
	}), {
		status,
		headers: { location }
	});
	prepareResponse(response, { addCookieHeader });
	return response;
}
function redirectTrailingSlash(trailingSlash, pathname) {
	if (pathname === "/" || isInternalPath(pathname)) return pathname;
	const path = collapseDuplicateTrailingSlashes(pathname, trailingSlash !== "never");
	if (path !== pathname) return path;
	if (trailingSlash === "ignore") return pathname;
	if (trailingSlash === "always" && !hasFileExtension(pathname)) return appendForwardSlash(pathname);
	if (trailingSlash === "never") return removeTrailingForwardSlash(pathname);
	return pathname;
}
// node_modules/astro/dist/core/errors/not-found.js
/**
* Renders the 404 error page when no route matched the request, or returns
* `undefined` when a route matched. Returns an empty `400` when the request
* path is over-encoded.
*
* `FetchState` only falls back to an SSR `404.astro`, so this renders a
* prerendered (or absent) custom 404 page: through
* `renderOptions.prerenderedErrorPageFetch` in production, or by rendering
* the page source in dev.
*/
function handleNotFound(state) {
	const invalidEncodingResponse = rejectInvalidEncoding(state);
	if (invalidEncodingResponse) return Promise.resolve(invalidEncodingResponse);
	if (state.routeData) return;
	return renderErrorFromState(state, state.request, {
		...state.renderOptions,
		status: 404,
		pathname: state.pathname
	});
}
// node_modules/astro/dist/core/redirects/render.js
function isExternalURL(url) {
	return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("//");
}
function redirectIsExternal(redirect) {
	if (typeof redirect === "string") return isExternalURL(redirect);
	else return isExternalURL(redirect.destination);
}
/**
* Computes the HTTP status code for a redirect response.
*
* - If the route has a `redirectRoute` and an explicit numeric status, that status is used.
* - Otherwise: GET → 301, non-GET (e.g. POST) → 308.
*/
function computeRedirectStatus(method, redirect, redirectRoute) {
	return redirectRoute && typeof redirect === "object" ? redirect.status : method === "GET" ? 301 : 308;
}
/**
* Resolves the final redirect target URL by substituting dynamic params into
* the redirect string (e.g. `/[slug]/page` → `/hello/page`).
*
* When `redirectRoute` is provided its route generator is used; otherwise params
* are substituted manually into the string redirect target.
*/
function resolveRedirectTarget(params, redirect, redirectRoute, trailingSlash) {
	if (typeof redirectRoute !== "undefined") return getRouteGenerator(redirectRoute.segments, trailingSlash)(params) || redirectRoute?.pathname || "/";
	else if (typeof redirect === "string") {
		if (redirectIsExternal(redirect)) return redirect;
		else {
			let target = redirect;
			for (const param of Object.keys(params)) {
				const paramValue = params[param];
				target = target.replace(`[${param}]`, () => paramValue).replace(`[...${param}]`, () => paramValue);
			}
			return target;
		}
	} else if (typeof redirect === "undefined") return "/";
	return redirect.destination;
}
async function renderRedirect(state) {
	markFeatureUsed(state.manifest, FetchFeatures.redirects);
	const { redirect, redirectRoute } = state.routeData;
	const status = computeRedirectStatus(state.request.method, redirect, redirectRoute);
	const headers = { location: encodeURI(resolveRedirectTarget(state.params, redirect, redirectRoute, state.manifest.trailingSlash)) };
	if (redirect && redirectIsExternal(redirect)) {
		if (typeof redirect === "string") return Response.redirect(redirect, status);
		else return Response.redirect(redirect.destination, status);
	}
	return new Response(null, {
		status,
		headers
	});
}
// node_modules/astro/dist/core/routing/redirect-page.js
/** The delay Astro's built-in redirect page uses for `status`. */
function redirectDelayFor(status) {
	return status === 302 ? 2 : 0;
}
/**
* Renders the project's `src/pages/3xx.astro` as the body of a redirect,
* returning its HTML.
*
* Returns `undefined` when the project has no `3xx.astro`, or when rendering it
* fails — the caller falls back to Astro's built-in redirect page so a broken
* custom page degrades to a working redirect instead of failing the build.
*
* Middleware is skipped: it already ran for the request that produced the
* redirect, and re-running it around a template render would let a middleware
* that redirects recurse.
*/
async function renderRedirectPage(manifest, request, props) {
	const route = getRouteTable(manifest).routes.find((candidate) => isRoute3xx(candidate.route));
	if (!route) return;
	const state = new FetchState(manifest, request);
	try {
		state.skipMiddleware = true;
		state.routeData = route;
		state.pathname = route.route;
		state.status = 200;
		state.componentInstance = await getEnvironment(manifest).getComponentByRoute(manifest, route);
		state.initialProps = { ...props };
		return await (await handleMiddleware(state, handlePages)).text();
	} catch (err) {
		state.logger.error("redirects", `Failed to render \`src/pages/3xx.astro\` for the redirect from \`${props.from}\` to \`${props.to}\`. Falling back to the built-in redirect page.\n${err instanceof Error ? err.stack ?? err.message : String(err)}`);
		return;
	} finally {
		try {
			const finalize = state.finalizeAll();
			if (finalize) await finalize;
		} catch (err) {
			state.logger.error("redirects", `Failed to finalize the \`src/pages/3xx.astro\` render for the redirect from \`${props.from}\` to \`${props.to}\`.\n${err instanceof Error ? err.stack ?? err.message : String(err)}`);
		}
	}
}
// node_modules/astro/dist/core/routing/handler.js
/**
* Dispatches request logging: through the facade's late-bound
* `logThisRequest` hook when the state was built by `BaseApp.render`'s fast
* path (preserving subclass overrides), else through the environment's
* `logRequest` behavior (dev request lines; prod/build/container no-op).
*/
function logRequestFromState(state, payload) {
	if (state.logRequest) state.logRequest(payload);
	else getEnvironment(state.manifest).logRequest(state.manifest, payload);
}
/**
* Runs actions then pages — the callback at the bottom of the middleware
* chain. A module-level function so passing it by reference costs zero
* per-request allocation.
*/
function actionsAndPages(state, ctx) {
	if (!state.skipMiddleware) {
		const actionResult = handleAction(ctx, state);
		if (actionResult) return actionResult.then((response) => response ?? handlePages(state, ctx));
	}
	return handlePages(state, ctx);
}
/**
* Swaps a bodiless redirect response for one carrying the project's rendered
* `src/pages/3xx.astro`.
*
* Only the build environment opts in (see `RenderEnvironment.rendersRedirectPage`):
* a static site has no `Location` header to follow, so the HTML body is the
* redirect. Responses that already carry a body — the trailing-slash
* normalizer's, or a page that rendered its own — are left alone.
*/
async function withRedirectPageBody(state, response) {
	const status = response.status;
	if (status < 300 || status >= 400 || response.body !== null) return response;
	if (!getEnvironment(state.manifest).rendersRedirectPage()) return response;
	const to = response.headers.get("location");
	if (!to) return response;
	const html = await renderRedirectPage(state.manifest, state.request, {
		from: state.pathname,
		to,
		status,
		delay: redirectDelayFor(status)
	});
	if (html === void 0) return response;
	const headers = new Headers(response.headers);
	if (!headers.has("content-type")) headers.set("content-type", "text/html");
	return new Response(html, {
		status,
		statusText: response.statusText,
		headers
	});
}
/**
* The composite "batteries-included" handler that wires up every request
* feature internally; `astro(state)` (astro/fetch) delegates here, as does
* `BaseApp.render`'s default-handler fast path.
*/
async function handleRequest(state) {
	await getResolvedLogger(state.manifest);
	markFeatureUsed(state.manifest, ALL_FETCH_FEATURES);
	const invalidEncodingResponse = rejectInvalidEncoding(state);
	if (invalidEncodingResponse) return invalidEncodingResponse;
	const trailingSlashRedirect = handleTrailingSlash(state);
	if (trailingSlashRedirect) return trailingSlashRedirect;
	const notFoundResponse = handleNotFound(state);
	if (notFoundResponse) return notFoundResponse;
	return render(state);
}
/**
* Renders a response for the given `FetchState`. Assumes trailing-slash
* redirects and routeData resolution have already run.
*
* User-triggered rewrites (`Astro.rewrite` / `ctx.rewrite`) go through
* `executeRewrite` on the current `FetchState` — they mutate the existing
* state in place and re-run middleware + page dispatch.
*/
async function render(state) {
	const routeData = state.routeData;
	const pathname = state.pathname;
	const request = state.request;
	const { addCookieHeader } = state.renderOptions;
	state.status = getDefaultStatusCode(state.manifest, routeData, pathname);
	let response;
	let finalizeError;
	try {
		const sessionP = state.manifest.sessionConfig ? provideSession(state) : void 0;
		const cacheP = provideCache(state);
		if (sessionP || cacheP) await Promise.all([sessionP, cacheP]);
		markFeatureUsed(state.manifest, FetchFeatures.sessions);
		if (routeData.type === "redirect") {
			const redirectResponse = await withRedirectPageBody(state, await renderRedirect(state));
			logRequestFromState(state, {
				pathname,
				method: request.method,
				statusCode: redirectResponse.status,
				isRewrite: false,
				timeStart: state.timeStart
			});
			prepareResponse(redirectResponse, { addCookieHeader });
			state.logger.flush();
			return redirectResponse;
		}
		const i18n = getI18n(state.manifest);
		if (!state.manifest.cacheProvider) {
			markFeatureUsed(state.manifest, FetchFeatures.cache);
			response = await handleMiddleware(state, actionsAndPages);
			if (i18n) response = await finalizeI18n(i18n, state, response);
		} else {
			const runPipeline = async () => {
				let res = await handleMiddleware(state, actionsAndPages);
				if (i18n) res = await finalizeI18n(i18n, state, res);
				return res;
			};
			response = await handleCache(state, runPipeline);
		}
		logRequestFromState(state, {
			pathname,
			method: request.method,
			statusCode: response.status,
			isRewrite: state.isRewriting,
			timeStart: state.timeStart
		});
	} catch (err) {
		state.logger.error(null, err.stack || err.message || String(err));
		return renderErrorFromState(state, request, {
			...state.renderOptions,
			status: 500,
			error: err,
			pathname: state.pathname
		});
	} finally {
		try {
			const finalize = state.finalizeAll();
			if (finalize) await finalize;
		} catch (err) {
			finalizeError = err;
			state.logger.error(null, err.stack || err.message || String(err));
		}
	}
	if (finalizeError) return renderErrorFromState(state, request, {
		...state.renderOptions,
		status: 500,
		error: finalizeError,
		pathname: state.pathname
	});
	if (REROUTABLE_STATUS_CODES.includes(response.status) && response.body === null && !state.skipErrorReroute) return renderErrorFromState(state, request, {
		...state.renderOptions,
		response,
		status: response.status,
		error: response.status === 500 ? null : void 0,
		pathname: state.pathname
	});
	response = await withRedirectPageBody(state, response);
	prepareResponse(response, { addCookieHeader });
	state.logger.flush();
	return response;
}
// node_modules/astro/dist/core/fetch/default-handler.js
/**
* The default request handler for `BaseApp`. Stateless: builds the
* per-request `FetchState` from the manifest and delegates to
* `handleRequest`.
*
* The export path (`astro/app/fetch/default-handler`), the class name, and
* no-arg constructibility are baked into generated builds
* (`core/fetch/vite-plugin.ts` emits `new DefaultFetchHandler()`), so all
* three survive.
*/
var DefaultFetchHandler = class {
	#manifest;
	/**
	* `BaseApp` passes itself so states resolve that app's manifest ahead of
	* the ambient one; generated builds construct the handler with no
	* arguments and use the ambient manifest.
	*/
	constructor(app) {
		this.#manifest = app?.manifest;
	}
	fetch = (request) => {
		const options = getRenderOptions(request);
		return handleRequest(new FetchState(this.#manifest ?? getAmbientManifest(), request, options));
	};
};
// \0virtual:astro:fetchable
var _virtual_astro_fetchable_default = new DefaultFetchHandler();
// node_modules/astro/dist/core/routing/match-request.js
/**
* Fully decodes a pathname, falling back to a single decode and then the raw pathname
* when validation fails. Matching runs before `render()`, so it must not throw for
* request input that render-time validation handles.
*/
function safeDecodePathname(manifest, pathname) {
	try {
		return validateAndDecodePathname(pathname);
	} catch (e) {
		new AstroIntegrationLogger(getLogger(manifest).options, manifest.adapterName).debug(e.toString());
		try {
			return decodeURI(pathname);
		} catch {
			return pathname;
		}
	}
}
/**
* Given a `Request`, returns the `RouteData` that matches its pathname — the
* appless, purely functional body of `BaseApp.match()`. By default, prerendered
* routes aren't returned, even if they are matched; when
* `allowPrerenderedRoutes` is `true`, matched prerendered routes are returned
* too.
*/
function matchRequest(manifest, request, allowPrerenderedRoutes = false) {
	const url = new URL(request.url);
	if (manifest.assets.has(url.pathname)) return void 0;
	let pathname = computePathnameFromDomain(request, url, manifest.i18n, manifest.base, manifest.trailingSlash, manifest.allowedDomains, getLogger(manifest));
	if (!pathname) pathname = prependForwardSlash(stripRequestBase(url.pathname, manifest.base));
	pathname = safeDecodePathname(manifest, pathname);
	const routeData = matchRoute(manifest, pathname);
	if (!routeData) return void 0;
	if (allowPrerenderedRoutes) return routeData;
	if (routeData.prerender) {
		if (routeData.params.length > 0) return matchAllRoutes(manifest, pathname).find((r) => !r.prerender);
		return;
	}
	return routeData;
}
// node_modules/astro/dist/core/app/base.js
var BaseApp = class BaseApp {
	manifest;
	#adapterLogger;
	baseWithoutTrailingSlash;
	/**
	* The streaming flag passed to the constructor, surfaced through the
	* protected `resolveStreaming()` hook and fed into the internal
	* `FetchState` facade hooks on the fast path.
	*/
	#streaming;
	/**
	* The handler that turns incoming `Request` objects into `Response`s.
	* Defaults to a `DefaultFetchHandler` pinned to this app and can be
	* overridden via `setFetchHandler` — typically by the bundled
	* entrypoint after importing `virtual:astro:fetchable`.
	*/
	#fetchHandler;
	#errorHandler;
	/**
	* Whether a custom fetch handler (from `src/fetch.ts`) has been set
	* via `setFetchHandler`. When false, the `DefaultFetchHandler` is
	* in use and all features are implicitly active.
	*/
	#hasCustomFetchHandler = false;
	/**
	* Whether the missing-feature check has already run. We only want
	* to warn once — after the first request in dev, or at build end.
	*/
	#featureCheckDone = false;
	get logger() {
		return getLogger(this.manifest);
	}
	/**
	* Route data derived from the manifest, used for route matching. Reads and
	* writes go through the single per-manifest route table, so HMR updates are
	* visible to every consumer at once.
	*/
	get manifestData() {
		return getRouteTable(this.manifest);
	}
	set manifestData(routesList) {
		updateRouteTable(this.manifest, routesList.routes);
	}
	get adapterLogger() {
		const currentOptions = this.logger.options;
		if (!this.#adapterLogger || this.#adapterLogger.options !== currentOptions) this.#adapterLogger = new AstroIntegrationLogger(currentOptions, this.manifest.adapterName);
		return this.#adapterLogger;
	}
	constructor(manifest, streaming = true) {
		this.manifest = manifest;
		this.baseWithoutTrailingSlash = removeTrailingForwardSlash(manifest.base);
		this.#streaming = streaming;
		getRouteTable(manifest);
		getLogger(manifest);
		this.#fetchHandler = new DefaultFetchHandler(this);
		this.#errorHandler = this.createErrorHandler();
	}
	/**
	* Resolves the user-configured logger destination from the manifest and
	* returns the logger. Lazy and only resolves once; safe to call before
	* the first render (adapters use this to log startup messages through
	* the configured destination).
	*/
	getLogger() {
		return getResolvedLogger(this.manifest);
	}
	/**
	* The streaming flag fed into the internal `FetchState` facade hooks on
	* the fast path. Returns the constructor flag by
	* default; `BuildApp` overrides this to return `undefined` so streaming
	* falls through to the environment default (`manifest.serverLike`).
	*/
	resolveStreaming() {
		return this.#streaming;
	}
	/**
	* Override the fetch handler used to dispatch requests. Entrypoints
	* call this with the default export of `virtual:astro:fetchable` to
	* plug in a user-authored handler from `src/fetch.ts`.
	*/
	setFetchHandler(handler) {
		this.#fetchHandler = handler;
		this.#hasCustomFetchHandler = !(handler instanceof DefaultFetchHandler);
	}
	/**
	* Returns the error handler used by this app. The default is a thin
	* bridge over the functional error API — strategy selection (production
	* default / dev / build) is environment-driven inside `renderErrorPage`.
	* External subclasses can override this to customize error rendering.
	*/
	createErrorHandler() {
		return { renderError: (request, options) => renderErrorPage(this.manifest, request, options, this.resolveStreaming()) };
	}
	/**
	* Resets the cached adapter logger so it picks up a new logger instance.
	* Used by BuildApp when the logger is replaced via setOptions().
	*/
	resetAdapterLogger() {
		this.#adapterLogger = void 0;
	}
	getAllowedDomains() {
		return this.manifest.allowedDomains;
	}
	matchesAllowedDomains(forwardedHost, protocol) {
		return BaseApp.validateForwardedHost(forwardedHost, this.manifest.allowedDomains, protocol);
	}
	static validateForwardedHost(forwardedHost, allowedDomains, protocol) {
		return validateHost(forwardedHost, protocol || "https", allowedDomains) !== void 0;
	}
	set setManifestData(newManifestData) {
		updateRouteTable(this.manifest, newManifestData.routes);
	}
	removeBase(pathname) {
		return stripRequestBase(pathname, this.manifest.base);
	}
	/**
	* Fully decodes a pathname, falling back to a single decode and then the raw pathname
	* when validation fails. Adapter matching runs before `render()`, so it must not throw
	* for request input that render-time validation handles.
	*/
	safeDecodePathname(pathname) {
		try {
			return validateAndDecodePathname(pathname);
		} catch (e) {
			this.adapterLogger.debug(e.toString());
			try {
				return decodeURI(pathname);
			} catch {
				return pathname;
			}
		}
	}
	/**
	* Extracts the base-stripped, decoded pathname from a request.
	* Used by adapters to compute the pathname for dev-mode route matching.
	*/
	getPathnameFromRequest(request) {
		const url = new URL(request.url);
		const pathname = prependForwardSlash(this.removeBase(url.pathname));
		return this.safeDecodePathname(pathname);
	}
	/**
	* Given a `Request`, it returns the `RouteData` that matches its `pathname`. By default, prerendered
	* routes aren't returned, even if they are matched.
	*
	* When `allowPrerenderedRoutes` is `true`, the function returns matched prerendered routes too.
	* @param request
	* @param allowPrerenderedRoutes
	*/
	match(request, allowPrerenderedRoutes = false) {
		return matchRequest(this.manifest, request, allowPrerenderedRoutes);
	}
	/**
	* A matching route function to use in the development server.
	* Contrary to the `.match` function, this function resolves props and params, returning the correct
	* route based on the priority, segments. It also returns the correct, resolved pathname.
	* @param pathname
	*/
	devMatch(pathname) {}
	computePathnameFromDomain(request) {
		return computePathnameFromDomain(request, new URL(request.url), this.manifest.i18n, this.manifest.base, this.manifest.trailingSlash, this.manifest.allowedDomains, this.logger);
	}
	async render(request, { addCookieHeader = false, clientAddress = Reflect.get(request, clientAddressSymbol), locals, prerenderedErrorPageFetch = fetch, routeData, waitUntil } = {}) {
		await getResolvedLogger(this.manifest);
		if (routeData) {
			this.logger.debug("router", "The adapter " + this.manifest.adapterName + " provided a custom RouteData for ", request.url);
			this.logger.debug("router", "RouteData");
			this.logger.debug("router", routeData);
		}
		if (locals) {
			if (typeof locals !== "object") {
				const error = new AstroError(LocalsNotAnObject);
				this.logger.error(null, error.stack);
				return this.renderError(request, {
					addCookieHeader,
					clientAddress,
					prerenderedErrorPageFetch,
					locals: void 0,
					routeData,
					waitUntil,
					status: 500,
					error
				});
			}
		}
		if (!routeData) {
			const domainPathname = this.computePathnameFromDomain(request);
			if (domainPathname) routeData = matchRoute(this.manifest, this.safeDecodePathname(domainPathname));
		}
		const resolvedOptions = {
			addCookieHeader,
			clientAddress,
			prerenderedErrorPageFetch,
			locals,
			routeData,
			waitUntil
		};
		let response;
		if (this.#fetchHandler instanceof DefaultFetchHandler) response = await handleRequest(new FetchState(this.manifest, request, resolvedOptions, {
			streaming: this.resolveStreaming(),
			renderError: (req, opts) => this.renderError(req, opts),
			logRequest: (payload) => this.logThisRequest(payload)
		}));
		else {
			setRenderOptions(request, resolvedOptions);
			response = await this.#fetchHandler.fetch(request);
		}
		this.#warnMissingFeatures();
		if (response.headers.get("X-Astro-Error")) {
			response.headers.delete(ASTRO_ERROR_HEADER);
			return this.renderError(request, {
				addCookieHeader,
				clientAddress,
				prerenderedErrorPageFetch,
				locals,
				routeData,
				waitUntil,
				response,
				status: response.status,
				error: response.status === 500 ? null : void 0
			});
		}
		return response;
	}
	setCookieHeaders(response) {
		return getSetCookiesFromResponse(response);
	}
	/**
	* Reads all the cookies written by `Astro.cookie.set()` onto the passed response.
	* For example,
	* ```ts
	* for (const cookie_ of App.getSetCookieFromResponse(response)) {
	*     const cookie: string = cookie_
	* }
	* ```
	* @param response The response to read cookies from.
	* @returns An iterator that yields key-value pairs as equal-sign-separated strings.
	*/
	static getSetCookieFromResponse = getSetCookiesFromResponse;
	/**
	* If it is a known error code, try sending the according page (e.g. 404.astro / 500.astro).
	* This also handles pre-rendered /404 or /500 routes.
	*
	* Delegates to the app's configured `ErrorHandler`. To customize behavior
	* for a specific environment, override `createErrorHandler()` rather than
	* this method.
	*/
	async renderError(request, options) {
		return this.#errorHandler.renderError(request, options);
	}
	/**
	* One-shot check: after the first request with a custom `src/fetch.ts`,
	* compare `usedFeatures` against the manifest and warn about any
	* configured features the user's pipeline doesn't call.
	*/
	#warnMissingFeatures() {
		if (this.#featureCheckDone || !this.#hasCustomFetchHandler) return;
		this.#featureCheckDone = true;
		const manifest = this.manifest;
		const missing = [];
		const used = getUsedFeatures(this.manifest);
		if (manifest.routes.some((r) => r.routeData.type === "redirect") && !(used & FetchFeatures.redirects)) missing.push("redirects");
		if (manifest.sessionConfig && !(used & FetchFeatures.sessions)) missing.push("sessions");
		if (manifest.actions && !(used & FetchFeatures.actions)) missing.push("actions");
		if (manifest.middleware && !(used & FetchFeatures.middleware)) missing.push("middleware");
		if (manifest.i18n && manifest.i18n.strategy !== "manual" && !(used & FetchFeatures.i18n)) missing.push("i18n");
		if (manifest.cacheConfig && !(used & FetchFeatures.cache)) missing.push("cache");
		for (const feature of missing) this.logger.warn("router", `Your project uses ${feature}, but your custom src/fetch.ts does not call the ${feature}() handler. This feature will not work unless your fetch handler calls it.`);
	}
	getDefaultStatusCode(routeData, pathname) {
		return getDefaultStatusCode(this.manifest, routeData, pathname);
	}
	getManifest() {
		return this.manifest;
	}
	logThisRequest({ pathname, method, statusCode, isRewrite, timeStart }) {
		const timeEnd = performance.now();
		this.logRequest({
			pathname,
			method,
			statusCode,
			isRewrite,
			reqTime: timeEnd - timeStart
		});
	}
};
// node_modules/astro/dist/core/app/app.js
var App = class extends BaseApp {
	isDev() {
		return false;
	}
	logRequest(_options) {}
};
// node_modules/astro/dist/core/app/entrypoints/virtual/prod.js
var createApp$1 = ({ streaming } = {}) => {
	const app = new App(manifest, streaming);
	app.setFetchHandler(_virtual_astro_fetchable_default);
	return app;
};
// node_modules/astro/dist/core/app/entrypoints/virtual/index.js
var createApp = createApp$1;
// node_modules/@astrojs/internal-helpers/dist/request.js
/**
* Utilities for extracting information from `Request`
*/
function getFirstForwardedValue(multiValueHeader) {
	return multiValueHeader?.toString()?.split(",").map((e) => e.trim())?.[0];
}
var IP_RE = /^[0-9a-fA-F.:]{1,45}$/;
/**
* Checks whether a string looks like an IP address (contains only characters
* that can appear in IPv4/IPv6 addresses and is within a reasonable length).
*
* This is a permissive allowlist — it won't catch every malformed IP, but it
* reliably rejects injection payloads. Does NOT use Node.js APIs so it works
* in all runtimes (Workers, Deno, etc.).
*/
function isValidIpAddress(value) {
	return IP_RE.test(value);
}
/**
* Extracts the first value from a potentially multi-value header and validates
* that it is a syntactically valid IP address.
*
* Useful for adapters that read client IP from a platform-specific header
*/
function getValidatedIpFromHeader(headerValue) {
	const raw = getFirstForwardedValue(headerValue);
	if (raw && isValidIpAddress(raw)) return raw;
}
/**
* Returns the first value associated to the `x-forwarded-for` header,
* but only if it is a valid IP address. Returns `undefined` otherwise.
*
* @param {Request} request
*/
function getClientIpAddress(request) {
	return getValidatedIpFromHeader(request.headers.get("x-forwarded-for"));
}
var app = createApp();
var entrypoint_default = { async fetch(request) {
	const url = new URL(request.url);
	const hasValidMiddlewareSecret = request.headers.get(ASTRO_MIDDLEWARE_SECRET_HEADER) === middlewareSecret;
	let realPath = null;
	let overrideTrusted = false;
	if (hasValidMiddlewareSecret) {
		overrideTrusted = true;
		realPath = request.headers.get(ASTRO_PATH_HEADER);
	} else if (url.searchParams.get("x_astro_path_token") === "fd9b5cf3-1719-455a-a13e-2e9fc517d996") {
		overrideTrusted = true;
		realPath = url.searchParams.get(ASTRO_PATH_PARAM);
	}
	if (overrideTrusted && (realPath === null || !realPath.startsWith("/"))) return new Response("Not Found", { status: 404 });
	if (typeof realPath === "string") {
		const target = new URL(realPath, url);
		const search = target.search || url.search;
		url.pathname = target.pathname;
		url.search = search;
		url.searchParams.delete(ASTRO_PATH_PARAM);
		url.searchParams.delete(ASTRO_PATH_TOKEN_PARAM);
		request = new Request(url.toString(), {
			method: request.method,
			headers: request.headers,
			...request.body ? {
				body: request.body,
				duplex: "half"
			} : {}
		});
	}
	const routeData = app.match(request);
	let locals = {};
	const astroLocalsHeader = request.headers.get(ASTRO_LOCALS_HEADER);
	if (astroLocalsHeader) {
		if (!hasValidMiddlewareSecret) return new Response("Forbidden", { status: 403 });
		locals = JSON.parse(astroLocalsHeader);
	}
	if (hasValidMiddlewareSecret) request.headers.delete(ASTRO_MIDDLEWARE_SECRET_HEADER);
	const response = await app.render(request, {
		routeData,
		clientAddress: getClientIpAddress(request),
		locals
	});
	if (app.setCookieHeaders) for (const setCookieHeader of app.setCookieHeaders(response)) response.headers.append("Set-Cookie", setCookieHeader);
	return response;
} };
export { entrypoint_default as default };
