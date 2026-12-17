# Keystone Authentication -- Deep Reference

Deep tier for `cloud-keystone-auth`, the Cloud Systems department's entry point. `CollegeLoader.loadDeep('cloud-systems', 'cloud-keystone-auth')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Keystone is the OpenStack identity service. It issues scoped tokens, and those tokens grant access to the other services. Every nova, neutron and cinder API call validates its token with Keystone.

Each token is scoped to one project. Resources in one project are not visible to another by default. Project isolation therefore starts with the token.

A scoped token also carries a service catalog. The catalog lists the endpoints for nova, neutron, cinder, glance, swift, heat and horizon. Services discover their peers through the catalog, so no one needs to hardcode endpoint URLs.

## Worked example: getting and using a scoped token (`cloud-keystone-auth`)

1. Send POST /v3/auth/tokens with a project scope.
2. Read the token from the X-Subject-Token header.
3. Read the service catalog that comes with the scoped token. It offers three endpoint types:

   | Endpoint type | Used for |
   |---------------|----------|
   | public | external clients |
   | internal | service-to-service calls |
   | admin | administrative operations |

4. Call a service at the endpoint the catalog gives, for example Nova. Nova validates the token with Keystone.
5. Nova then uses the catalog to find Neutron and Glance. An instance launch selects a hypervisor through the scheduler, copies the Glance image, provisions a Neutron port and then boots the instance. Neutron's API calls also require a Keystone token.
6. Watch the clock. Token lifetime defaults to 1 hour, and the catalog shows the expiry timestamp.

For work that must outlive a single token, application credentials allow long-lived tokens without exposing a user's password.

## Where the same reasoning reappears

- **`cloud-nova-instances`**: Nova instance lifecycle operations authenticate against Keystone for every API call. Nova also uses the catalog to find Neutron and Glance, which is the catalog's peer discovery at work.
- **`cloud-neutron-networking`**: Neutron network operations require a valid scoped token from Keystone and use the catalog endpoint. Tenant (project) networks are private, isolated VLAN or VXLAN segments per project, so the project boundary that Keystone draws also shapes the network.
- **`cloud-horizon-dashboard`**: Horizon, a Django web application, authenticates users through Keystone and scopes each session to the selected project. Regular users see resources in their own project only. Admin users see resources across all projects through the Admin menu.

## Common mistakes

- **Hardcoding endpoint URLs.** The service catalog exists so that services can discover their peers. A hardcoded URL gives that up.
- **Expecting to see another project's resources.** Each token is scoped to one project, and resources in one project are not visible to another by default. In Horizon, only admin scope shows resources across all projects.
- **Treating a token as permanent, or a password as the fix.** A token lasts 1 hour by default, and the catalog shows when it expires. For long-lived access, application credentials avoid exposing a user's password.

## Cross-References

- cloud-nova-instances
- cloud-neutron-networking
- cloud-horizon-dashboard
