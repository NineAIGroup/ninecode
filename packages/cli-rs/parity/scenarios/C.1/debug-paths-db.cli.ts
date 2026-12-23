// `debug paths db` with a relative `NINECODE_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { NINECODE_DB: "../custom/./my.db" },
})
