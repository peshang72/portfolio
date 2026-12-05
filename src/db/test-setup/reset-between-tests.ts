// Vitest setup file for the content module tests: every test starts with empty tables.
import { afterAll, beforeEach } from "vitest";
import { resetTestDatabase, testDb } from "../testing";

beforeEach(() => resetTestDatabase());
afterAll(() => testDb.$client.end());
