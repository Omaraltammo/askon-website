"use strict";
/* Arriving from the projects page: the dot filled the screen there, so this page starts under it and the dot shrinks away (projects.css) */
try { if (sessionStorage.getItem("askon-dot")) { sessionStorage.removeItem("askon-dot"); document.documentElement.classList.add("enter"); } } catch (e) {}
