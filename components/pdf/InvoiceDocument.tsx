
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { InvoiceFormValues } from '../../lib/schemas';
import { format } from 'date-fns';

// Register a standard font (optional, using built-in Helvetica for now)
// Font.register({ family: 'Inter', src: '...' });

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 40,
        fontFamily: 'Helvetica',
        fontSize: 10,
        color: '#333',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
    },
    titleContainer: {
        flexDirection: 'column',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    invoiceMeta: {
        flexDirection: 'column',
        alignItems: 'flex-end',
    },
    metaRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    metaLabel: {
        color: '#666',
        width: 80,
        textAlign: 'right',
        marginRight: 10,
    },
    metaValue: {
        fontWeight: 'bold',
        textAlign: 'right',
    },
    billContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
        gap: 40,
    },
    billSection: {
        flex: 1,
    },
    billLabel: {
        color: '#666',
        fontWeight: 'bold',
        marginBottom: 8,
        textTransform: 'uppercase',
        fontSize: 9,
    },
    billName: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    billText: {
        color: '#444',
        marginBottom: 2,
    },
    table: {
        flexDirection: 'column',
        marginBottom: 30,
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 8,
        marginBottom: 8,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
        paddingVertical: 8,
    },
    colDesc: { flex: 4 },
    colQty: { flex: 1, textAlign: 'right' },
    colRate: { flex: 1, textAlign: 'right' },
    colTotal: { flex: 1, textAlign: 'right' },

    headerText: {
        color: '#666',
        fontWeight: 'bold',
        fontSize: 9,
    },

    totalsContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    totalsBox: {
        width: 200,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    grandTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#DDD',
        paddingTop: 8,
        marginTop: 4,
    },
    grandTotalText: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 40,
        right: 40,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
        paddingTop: 20,
        textAlign: 'center',
        color: '#999',
        fontSize: 8,
    },
});

interface InvoiceDocumentProps {
    data: InvoiceFormValues;
}

const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({ data }) => {
    const subtotal = data.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const taxAmount = (subtotal * (data.taxRate || 0)) / 100;
    const total = subtotal + taxAmount;

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={[styles.title, { color: data.themeColor || '#000' }]}>Invoice</Text>
                        <Text>#{data.invoiceNumber}</Text>
                    </View>
                    <View style={styles.invoiceMeta}>
                        <View style={styles.metaRow}>
                            <Text style={styles.metaLabel}>Issue Date:</Text>
                            <Text style={styles.metaValue}>{format(new Date(data.issueDate), 'MMM dd, yyyy')}</Text>
                        </View>
                        <View style={styles.metaRow}>
                            <Text style={styles.metaLabel}>Due Date:</Text>
                            <Text style={styles.metaValue}>{format(new Date(data.dueDate), 'MMM dd, yyyy')}</Text>
                        </View>
                    </View>
                </View>

                {/* Bill To/From */}
                <View style={styles.billContainer}>
                    <View style={styles.billSection}>
                        <Text style={styles.billLabel}>From</Text>
                        <Text style={styles.billName}>{data.billFrom.name}</Text>
                        {data.billFrom.address && <Text style={styles.billText}>{data.billFrom.address}</Text>}
                        {data.billFrom.email && <Text style={styles.billText}>{data.billFrom.email}</Text>}
                    </View>
                    <View style={styles.billSection}>
                        <Text style={styles.billLabel}>Bill To</Text>
                        <Text style={styles.billName}>{data.billTo.name}</Text>
                        {data.billTo.address && <Text style={styles.billText}>{data.billTo.address}</Text>}
                        {data.billTo.email && <Text style={styles.billText}>{data.billTo.email}</Text>}
                    </View>
                </View>

                {/* Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.colDesc, styles.headerText]}>Description</Text>
                        <Text style={[styles.colQty, styles.headerText]}>Qty</Text>
                        <Text style={[styles.colRate, styles.headerText]}>Price</Text>
                        <Text style={[styles.colTotal, styles.headerText]}>Total</Text>
                    </View>
                    {data.items.map((item, index) => (
                        <View key={index} style={styles.tableRow}>
                            <Text style={styles.colDesc}>{item.description}</Text>
                            <Text style={styles.colQty}>{item.quantity}</Text>
                            <Text style={styles.colRate}>{item.unitPrice.toFixed(2)}</Text>
                            <Text style={styles.colTotal}>{(item.quantity * item.unitPrice).toFixed(2)}</Text>
                        </View>
                    ))}
                </View>

                {/* Totals */}
                <View style={styles.totalsContainer}>
                    <View style={styles.totalsBox}>
                        <View style={styles.totalRow}>
                            <Text style={{ color: '#666' }}>Subtotal</Text>
                            <Text>{subtotal.toFixed(2)} {data.currency}</Text>
                        </View>
                        <View style={styles.totalRow}>
                            <Text style={{ color: '#666' }}>Tax ({data.taxRate}%)</Text>
                            <Text>{taxAmount.toFixed(2)} {data.currency}</Text>
                        </View>
                        <View style={styles.grandTotal}>
                            <Text style={styles.grandTotalText}>Total</Text>
                            <Text style={[styles.grandTotalText, { color: data.themeColor }]}>
                                {total.toFixed(2)} {data.currency}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text>Thank you for your business!</Text>
                    {data.paymentMethod && <Text style={{ marginTop: 4 }}>Payment via: {data.paymentMethod}</Text>}
                </View>
            </Page>
        </Document>
    );
};

export default InvoiceDocument;
