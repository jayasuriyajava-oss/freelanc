import { db } from '@/lib/db'
import type { Prisma, PrismaClient } from '@prisma/client'
import { NotFoundError } from '@/lib/errors'

export interface FindManyParams {
  skip?: number
  take?: number
  where?: Record<string, any>
  orderBy?: Record<string, 'asc' | 'desc'> | Record<string, 'asc' | 'desc'>[]
}

// Minimal type that covers both PrismaClient and the transaction client
export type PrismaTx = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">

/**
 * Base repository providing standard CRUD operations.
 * T is the model delegate type from PrismaClient.
 */
export class BaseRepository<ModelName extends Prisma.ModelName> {
  protected modelName: Uncapitalize<ModelName>

  constructor(modelName: Uncapitalize<ModelName>) {
    this.modelName = modelName
    if (!db[modelName as keyof PrismaClient]) {
      throw new Error(`Model ${modelName} not found in PrismaClient`)
    }
  }
  
  protected getClient(tx?: PrismaTx): any {
    return (tx || db)[this.modelName as keyof PrismaTx]
  }

  async findById(id: string, tx?: PrismaTx): Promise<any | null> {
    return this.getClient(tx).findUnique({ where: { id } })
  }

  async findByIdOrThrow(id: string, resourceName = 'Resource', tx?: PrismaTx): Promise<any> {
    const item = await this.findById(id, tx)
    if (!item) throw new NotFoundError(resourceName)
    return item
  }

  async findMany(params: FindManyParams = {}, tx?: PrismaTx): Promise<any[]> {
    return this.getClient(tx).findMany({
      skip: params.skip,
      take: params.take,
      where: params.where,
      orderBy: params.orderBy,
    })
  }

  async count(where?: Record<string, any>, tx?: PrismaTx): Promise<number> {
    return this.getClient(tx).count({ where })
  }

  async create(data: Record<string, any>, tx?: PrismaTx): Promise<any> {
    return this.getClient(tx).create({ data })
  }

  async update(id: string, data: Record<string, any>, tx?: PrismaTx): Promise<any> {
    return this.getClient(tx).update({
      where: { id },
      data,
    })
  }

  async delete(id: string, tx?: PrismaTx): Promise<any> {
    return this.getClient(tx).delete({
      where: { id },
    })
  }
}
