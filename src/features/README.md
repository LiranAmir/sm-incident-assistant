# Example Features

`hello-world`, `subscription`, and `user` are example features with unit tests. They serve as a demonstration for how you may want to structure your own code. **All three, including this README, should be deleted when creating a new microservice**.

The code structure is an implementation of [vertical slice architecture](https://jimmybogard.com/vertical-slice-architecture/). Some things to notice:

- Code related to a specific feature in a domain is co-located, usually within the same file. Most features will have an input validation schema, a handler, and a route that ties the schema and handler together at a web endpoint. This prevents the developer from having to jump between multiple folders to get the full understanding of the different parts of an implemented feature.
- Because of the previous point, it is okay and expected to couple code within the feature itself. However, a feature should never share code directly with another feature. Shared code should be carefully considered. If and when the shared code is identified, it should be lifted higher up in the directory structure. Feature A should never be coupled to Feature B.
- The example unit tests are not comprehensive. We should aim to cover all parts of the code including schema, handlers, and routes.
- This organization structure is suggestive, not prescriptive. Your team knows best how to organize your project.
