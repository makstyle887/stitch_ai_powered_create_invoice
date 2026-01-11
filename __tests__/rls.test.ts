
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createClient } from '@supabase/supabase-js'

describe('Supabase RLS Policies', () => {
    let testUser: any
    let testOrg: any
    let otherOrg: any
    let userClient: any
    let adminClient: any

    beforeAll(async () => {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

        adminClient = createClient(supabaseUrl, supabaseServiceKey, {
            auth: {
                persistSession: false
            }
        })

        // 1. Create a test user
        const email = `test-${Date.now()}@example.com`
        const password = 'password123'

        const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
            email,
            password,
            email_confirm: true
        })

        if (authError) throw authError
        testUser = authData.user

        // 2. Create organizations
        const { data: orgData, error: orgError } = await adminClient
            .from('organizations')
            .insert({ name: 'Test Org', slug: `test-org-${Date.now()}` })
            .select()
            .single()

        if (orgError) throw orgError
        testOrg = orgData

        const { data: otherData, error: otherError } = await adminClient
            .from('organizations')
            .insert({ name: 'Other Org', slug: `other-org-${Date.now()}` })
            .select()
            .single()

        if (otherError) throw otherError
        otherOrg = otherData

        // 3. Add user to organization as owner
        const { error: memberError } = await adminClient
            .from('members')
            .insert({ org_id: testOrg.id, user_id: testUser.id, role: 'owner' })

        if (memberError) throw memberError

        // 4. Create a client for the test user
        const { data: sessionData, error: sessionError } = await adminClient.auth.signInWithPassword({
            email,
            password
        })
        if (sessionError) throw sessionError

        userClient = createClient(supabaseUrl, supabaseAnonKey, {
            global: {
                headers: {
                    Authorization: `Bearer ${sessionData.session.access_token}`
                }
            }
        })
    })

    afterAll(async () => {
        // Cleanup
        if (testOrg) await adminClient.from('organizations').delete().eq('id', testOrg.id)
        if (otherOrg) await adminClient.from('organizations').delete().eq('id', otherOrg.id)
        if (testUser) await adminClient.auth.admin.deleteUser(testUser.id)
    })

    it('allows user to see their own organization', async () => {
        const { data, error } = await userClient.from('organizations').select('id')
        expect(error).toBeNull()
        expect(data).toContainEqual({ id: testOrg.id })
    })

    it('allows user to create a client in their organization', async () => {
        const { data, error } = await userClient
            .from('clients')
            .insert({ org_id: testOrg.id, name: 'New Client' })
            .select()

        expect(error).toBeNull()
        expect(data?.[0].name).toBe('New Client')
    })

    it('prevents user from creating a client in an organization they don\'t belong to', async () => {
        const { error } = await userClient
            .from('clients')
            .insert({ org_id: otherOrg.id, name: 'Illegal Client' })

        expect(error).not.toBeNull()
    })
})
