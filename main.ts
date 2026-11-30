#!/usr/bin/env -S deno run --allow-read --allow-write=. main.ts

import * as HTML from "https://jsr.io/@huguesguilleus/blogger/0.1.0/html.ts";

const STYLE = (await Deno.readTextFile("style.css"))
	.replaceAll(/[\r\n\t]+/g, "")
	.replaceAll(": ", ":")
	.replaceAll(" {", "{")
	.replaceAll(";}", "}");

const TOC = (await Deno.readTextFile("toc.js")).replaceAll(/[\r\n\t]/g, "");

await Deno.mkdir("public", { recursive: true });

const dirs = [];
for await (const { name: dir, isDirectory } of Deno.readDir(".")) {
	if (dir.startsWith(".") || !isDirectory) continue;
	if (dir === "public") continue;
	dirs.push(dir);

	const files = (await Array.fromAsync(
		Deno.readDir(dir),
		(entry) => entry.name,
	)).sort();

	Deno.writeTextFile(
		`public/${dir}.html`,
		HTML.htmlRoot(
			"html lang=fr",
			HTML.html(
				"head",
				HTML.htmlAttr`meta charset=utf-8`(),
				HTML.htmlAttr`meta name=viewport content='width=device-width,initial-scale=1'`(),
				HTML.html("title", dir),
				HTML.html("style", { h: STYLE }),
			),
			HTML.html(
				"body.withAside",
				HTML.html("h1", HTML.htmlAttr`a href=.`("<-"), " ", dir),
				HTML.html(
					"aside id=toc",
					HTML.html(
						"div",
						files.map((file, i) =>
							HTML.htmlAttr`a.toc href=#${i + ""}`(
								file.replace(".txt", ""),
							)
						),
					),
				),
				HTML.html(
					"main",
					await Promise.all(
						files.map((name, i) => parse(i, dir, name)),
					),
				),
				HTML.html("script", { h: TOC }),
			),
		),
	);
}
dirs.sort();

async function parse(
	i: number,
	dir: string,
	name: string,
): Promise<HTML.CHILDREN> {
	const nameSimple = name.replace(".txt", "").replace(".dir", "");
	return HTML.html(
		"div",
		HTML.html(
			`h2 id=${i + ""}`,
			HTML.htmlAttr`a href=#${i + ""}`("#"),
			" ",
			nameSimple,
			" ",
		),
		name.endsWith(".dir")
			? HTML
				.htmlAttr`a href=https://pv.naube.fr/file/${dir}/${nameSimple}`(
					"fichiers ~>",
				)
			: HTML
				.htmlAttr`a href=https://pv.naube.fr/file/${dir}/${nameSimple}.pdf`(
					"PDF ~>",
				),
		(await Deno.readTextFile(dir + "/" + name)).split(/\r?\n/).map(
			(line) => {
				if (line == "") return "";
				else if (line.startsWith("==")) {
					return HTML.html("h3", line.replace(/^=+ +/, "").trim());
				} else {
					const [_, tag = "", rest = ""] =
						line.match(/(\S+)\s+(.*)/) ?? [];
					return HTML.html(
						"div",
						HTML.htmlAttr`a id=${i + ""}.${tag} href=#${
							i + ""
						}.${tag}`(tag),
						" ",
						rest,
					);
				}
			},
		),
	);
}

Deno.writeTextFile(
	"public/index.html",
	HTML.htmlRoot(
		"html lang=fr",
		HTML.html(
			"head",
			HTML.htmlAttr`meta charset=utf-8`(),
			HTML.htmlAttr`meta name=viewport content='width=device-width,initial-scale=1'`(),
			HTML.html("title", "Index des PV"),
			HTML.html("style", { h: STYLE }),
		),
		HTML.html(
			"body",
			HTML.html("h1", " Index des PV"),
			HTML.html(
				"aside",
				dirs.map((dir) => HTML.htmlAttr`a.toc href="${dir}.html"`(dir)),
			),
			HTML.html(
				"main",
				HTML.htmlAttr`a href=..`("[Accueil]"),
				HTML.html("br"),
				HTML.html("br"),
				(await Deno.readTextFile("README.md")).split("\n").map((line) =>
					HTML.html("div", line)
				),
			),
		),
	),
);
