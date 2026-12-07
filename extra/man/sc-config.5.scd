sc-config(5)

# NAME

sc-config - GSD Skill Creator configuration file format

# DESCRIPTION

The *skill-creator* commands that work on the repository zones (*project*,
*contrib*, *www*) read one JSON configuration file, _.sc-config.json_, in
the directory they run from. When the file is absent, every field takes its
default. There is no user-level configuration file.

The file is validated strictly: a key not listed below, a value of the
wrong type or invalid JSON makes the command fail with a message naming
the field.

# SCHEMA

The configuration file is a JSON object with the following fields, all
optional:

*home* (string)
	Directory that holds local projects. A relative path is resolved
	against the directory holding _.sc-config.json_. Default: "projects".

*external_projects* (array of objects)
	Projects kept outside *home*, listed by *skill-creator project list*.
	Each entry has:

	*name* (string): lowercase letters, digits and hyphens, starting with
	a letter or digit.

	*path* (string): absolute path to the project directory.

	Default: [].

*upstream_forks* (object of strings)
	Map from a fork name to the path of its local checkout, listed by
	*skill-creator contrib list* as upstream contributions. Default: {}.

*www* (object)
	Website staging layout under _www/_, with two fields:

	*build_dir* (string): built site directory. Default: "site".

	*tools_dir* (string): tools directory. Default: "tools".

# DEFAULTS

```
{
  "home": "projects",
  "external_projects": [],
  "upstream_forks": {},
  "www": {
    "build_dir": "site",
    "tools_dir": "tools"
  }
}
```

# EXAMPLES

Minimal configuration (all defaults):

```
{}
```

Projects in another directory, one external project and one upstream fork:

```
{
  "home": "workspace",
  "external_projects": [
    { "name": "my-app", "path": "/home/user/code/my-app" }
  ],
  "upstream_forks": {
    "some-library": "/home/user/forks/some-library"
  },
  "www": {
    "build_dir": "public"
  }
}
```

# SEE ALSO

*skill-creator*(1), *gsd-os*(1)

# AUTHORS

Maintained by the GSD project. See _https://github.com/Tibsfox/gsd-skill-creator_.
